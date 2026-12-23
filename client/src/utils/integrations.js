/**
 * Real zero-config integrations for Google Calendar, Apple/Outlook (.ics),
 * Gmail compose, and smart Email-to-Task scheduling.
 */

function toICSDate(dateObj) {
  const y = dateObj.getUTCFullYear();
  const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function escapeICS(value = '') {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function getEventDates(task) {
  const base = task.dueDate ? new Date(task.dueDate) : new Date();
  const validBase = Number.isNaN(base.getTime()) ? new Date() : base;
  const start = new Date(
    Date.UTC(validBase.getUTCFullYear(), validBase.getUTCMonth(), validBase.getUTCDate())
  );
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { startStr: toICSDate(start), endStr: toICSDate(end) };
}

/**
 * Generates a pre-filled Google Calendar event creation URL (opens directly in Google Calendar).
 */
export function buildGoogleCalendarUrl(task, includeDescription = true) {
  const { startStr, endStr } = getEventDates(task);
  const details = includeDescription
    ? [
        task.description || 'Scheduled from TaskFlow.',
        '',
        `Priority: ${task.priority}`,
        `Status: ${task.status}`,
      ].join('\n')
    : `Priority: ${task.priority} • Status: ${task.status}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `[TaskFlow] ${task.title}`,
    dates: `${startStr}/${endStr}`,
    details,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Generates a pre-filled Gmail compose URL (works instantly in browser without SMTP keys).
 */
export function buildGmailComposeUrl(task) {
  const dueLine = task.dueDate
    ? `Due Date: ${new Date(task.dueDate).toISOString().split('T')[0]}`
    : 'Due Date: Not set';
  const body = [
    `Task: ${task.title}`,
    `Priority: ${task.priority}`,
    `Status: ${task.status}`,
    dueLine,
    '',
    task.description || 'Shared from TaskFlow Smart Task Management.',
  ].join('\n');

  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    su: `[TaskFlow] ${task.title}`,
    body,
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
}

/**
 * Builds an RFC-5545 .ics calendar file string for one or many tasks
 * with configurable VALARM reminder lead time.
 */
export function buildICSContent(tasks = [], { reminderMinutes = 60, includeDescription = true } = {}) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TaskFlow//Smart Task Management//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  tasks.forEach((task) => {
    const { startStr, endStr } = getEventDates(task);
    const descParts = [
      includeDescription && task.description ? task.description : '',
      `Priority: ${task.priority} | Status: ${task.status}`,
    ].filter(Boolean);

    lines.push(
      'BEGIN:VEVENT',
      `UID:taskflow-${task._id || Math.random().toString(36).slice(2)}@taskflow.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${startStr}`,
      `DTEND;VALUE=DATE:${endStr}`,
      `SUMMARY:${escapeICS(task.title)}`,
      `DESCRIPTION:${escapeICS(descParts.join('\n'))}`,
      'BEGIN:VALARM',
      `TRIGGER:-PT${Math.max(5, Number(reminderMinutes) || 60)}M`,
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeICS(`Reminder: ${task.title}`)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadICSFile(filename, tasks, options) {
  const content = buildICSContent(tasks, options);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Parses a pasted email snippet into a structured TaskFlow task draft.
 */
export function parseEmailToTask({ subject = '', sender = '', body = '' }) {
  const combined = `${subject}\n${body}`.trim();
  const cleanTitle = (subject.trim() || body.trim().split('\n')[0] || 'Follow up email task')
    .replace(/^(re|fwd):\s*/i, '')
    .slice(0, 120);

  let priority = 'Medium';
  if (/\b(urgent|asap|critical|deadline|immediately|important|blocker|today|eod)\b/i.test(combined)) {
    priority = 'High';
  } else if (/\b(fyi|whenever|low priority|optional|later)\b/i.test(combined)) {
    priority = 'Low';
  }

  let dueDate = null;
  const isoMatch = combined.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  const inDaysMatch = combined.match(/\bin\s+(\d+)\s+days?\b/i);

  const offsetISO = (days) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().split('T')[0];
  };

  if (isoMatch) {
    dueDate = isoMatch[1];
  } else if (inDaysMatch) {
    dueDate = offsetISO(Number.parseInt(inDaysMatch[1], 10));
  } else if (/\b(today|eod|end of day)\b/i.test(combined)) {
    dueDate = offsetISO(0);
  } else if (/\btomorrow\b/i.test(combined)) {
    dueDate = offsetISO(1);
  } else if (/\bnext week\b/i.test(combined)) {
    dueDate = offsetISO(7);
  }

  const descriptionParts = [];
  if (sender.trim()) descriptionParts.push(`From: ${sender.trim()}`);
  if (body.trim()) descriptionParts.push(body.trim());
  descriptionParts.push('(Imported via TaskFlow Gmail / Email-to-Task tool)');

  return {
    title: cleanTitle,
    description: descriptionParts.join('\n\n').slice(0, 2000),
    priority,
    status: 'Pending',
    dueDate,
  };
}
