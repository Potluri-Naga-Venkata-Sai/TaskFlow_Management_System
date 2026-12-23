import { MOCK_DATA_TAG } from './taskUtils';

function offsetDateISO(daysFromToday) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  return date.toISOString().split('T')[0];
}

/**
 * Clearly labeled sample/mock tasks so reviewers can explore the dashboard,
 * charts, overdue alerts, filters, and pagination immediately.
 * Every record contains the `[Mock Data]` marker so it can be identified and cleared safely.
 */
export function buildMockTasks() {
  return [
    {
      title: 'Finalize REST API documentation',
      description: `${MOCK_DATA_TAG} Review request/response schemas, HTTP status codes, and example payloads in README and Postman.`,
      priority: 'High',
      status: 'In Progress',
      dueDate: offsetDateISO(1),
    },
    {
      title: 'Fix overdue notification badge count',
      description: `${MOCK_DATA_TAG} Verify UTC start-of-day comparison excludes completed tasks from overdue counters.`,
      priority: 'High',
      status: 'Pending',
      dueDate: offsetDateISO(-2),
    },
    {
      title: 'Design dark mode chart contrast palette',
      description: `${MOCK_DATA_TAG} Ensure Recharts tooltips, gridlines, and legends remain crisp in both light and dark themes.`,
      priority: 'Medium',
      status: 'Completed',
      dueDate: offsetDateISO(-1),
    },
    {
      title: 'Audit Mongoose indexes for dashboard queries',
      description: `${MOCK_DATA_TAG} Benchmark $facet aggregation query with compound index on status and dueDate.`,
      priority: 'Medium',
      status: 'In Progress',
      dueDate: offsetDateISO(3),
    },
    {
      title: 'Record demo walkthrough screenshots',
      description: `${MOCK_DATA_TAG} Capture desktop, dark mode, task details slide-over, and mobile drawer views for GitHub README.`,
      priority: 'Low',
      status: 'Pending',
      dueDate: offsetDateISO(6),
    },
    {
      title: 'Verify CORS allowlist for deployment',
      description: `${MOCK_DATA_TAG} Confirm CLIENT_URL strictly permits only the deployed frontend origin in production mode.`,
      priority: 'High',
      status: 'Completed',
      dueDate: offsetDateISO(-3),
    },
    {
      title: 'Refactor form validation error hints',
      description: `${MOCK_DATA_TAG} Add inline character counter indicators and accessible aria-invalid messages on TaskForm.`,
      priority: 'Medium',
      status: 'Pending',
      dueDate: offsetDateISO(2),
    },
    {
      title: 'Prepare Code0 review checklist',
      description: `${MOCK_DATA_TAG} Document real API, database, frontend, and debugging reviews independently in README.`,
      priority: 'Low',
      status: 'Completed',
      dueDate: offsetDateISO(0),
    },
  ];
}

const AUTO_BOT_TEMPLATES = [
  {
    title: 'Review API error handling edge cases',
    description: 'Auto-created by TaskFlow Bot. Check 400/404/500 responses and verify no internal stack traces leak.',
    priority: 'High',
    status: 'Pending',
    daysOffset: 2,
  },
  {
    title: 'Run responsive layout check on mobile view',
    description: 'Auto-created by TaskFlow Bot. Test sidebar drawer, navbar search, and card grid at 375px width.',
    priority: 'Medium',
    status: 'In Progress',
    daysOffset: 1,
  },
  {
    title: 'Clean up unused imports and console logs',
    description: 'Auto-created by TaskFlow Bot. Do a quick hygiene pass across client/src and server/ before committing.',
    priority: 'Low',
    status: 'Pending',
    daysOffset: 4,
  },
  {
    title: 'Test pagination and combined search filters',
    description: 'Auto-created by TaskFlow Bot. Verify status + priority + keyword search return accurate totals.',
    priority: 'Medium',
    status: 'Pending',
    daysOffset: 3,
  },
  {
    title: 'Verify MongoDB Atlas backup and indexes',
    description: 'Auto-created by TaskFlow Bot. Inspect active indexes on the tasks collection in MongoDB Atlas.',
    priority: 'High',
    status: 'In Progress',
    daysOffset: 5,
  },
  {
    title: 'Update Postman collection environment variables',
    description: 'Auto-created by TaskFlow Bot. Ensure baseUrl points to port 5001 and taskId chains properly.',
    priority: 'Low',
    status: 'Pending',
    daysOffset: 2,
  },
];

let botTemplateCursor = 0;

export function generateAutoTask() {
  const template = AUTO_BOT_TEMPLATES[botTemplateCursor % AUTO_BOT_TEMPLATES.length];
  botTemplateCursor += 1;
  return {
    title: template.title,
    description: template.description,
    priority: template.priority,
    status: template.status,
    dueDate: offsetDateISO(template.daysOffset),
  };
}

export function buildGoalPlanTasks(goalText) {
  const cleanGoal = goalText.trim().replace(/[.!?]+$/, '').slice(0, 60) || 'Project Launch';
  return [
    {
      title: `Scope & architecture: ${cleanGoal}`,
      description: `Planned by TaskFlow Agent for goal "${cleanGoal}". Define requirements, data model, and milestones.`,
      priority: 'High',
      status: 'Pending',
      dueDate: offsetDateISO(1),
    },
    {
      title: `Build core API & database: ${cleanGoal}`,
      description: `Planned by TaskFlow Agent for goal "${cleanGoal}". Implement endpoints, validation, and error handling.`,
      priority: 'High',
      status: 'Pending',
      dueDate: offsetDateISO(3),
    },
    {
      title: `Design UI & integrate views: ${cleanGoal}`,
      description: `Planned by TaskFlow Agent for goal "${cleanGoal}". Build responsive components and wire live API calls.`,
      priority: 'Medium',
      status: 'Pending',
      dueDate: offsetDateISO(5),
    },
    {
      title: `Test, audit & deploy: ${cleanGoal}`,
      description: `Planned by TaskFlow Agent for goal "${cleanGoal}". Verify edge cases, run automated tests, and update docs.`,
      priority: 'Medium',
      status: 'Pending',
      dueDate: offsetDateISO(7),
    },
  ];
}

const URGENT_KEYWORDS = /\b(bug|urgent|critical|hotfix|crash|outage|security|deadline|prod|blocker|fix)\b/i;

/**
 * Lightweight rule-based agent command parser for TaskFlow Bot.
 * Recognizes auto-create, goal breakdown planning, overdue auto-escalation,
 * daily briefing, mock data, stats queries, and natural-language task creation.
 */
export function parseBotCommand(rawInput, options = {}) {
  const { autoKeywordPriority = true } = options;
  const text = rawInput.trim();
  const lower = text.toLowerCase();

  if (!text) {
    return { type: 'empty' };
  }

  if (/^(help|commands|\?|what can you do)/i.test(lower)) {
    return { type: 'help' };
  }

  if (/(daily\s+brief|briefing|morning\s+summary|what\s+should\s+i\s+do|prioritize\s+my\s+day)/i.test(lower)) {
    return { type: 'daily_briefing' };
  }

  if (/(auto[\s-]*(escalate|prioritize)|escalate\s+overdue|prioritize\s+overdue|fix\s+overdue)/i.test(lower)) {
    return { type: 'escalate_overdue' };
  }

  if (/(clear|remove|delete).*(mock|sample)\s*data/i.test(lower)) {
    return { type: 'clear_mock' };
  }

  if (/(stats|summary|progress|overview|how am i doing|status report)/i.test(lower)) {
    return { type: 'stats' };
  }

  if (/(load|add|seed).*(mock|sample)\s*data/i.test(lower)) {
    return { type: 'seed_mock' };
  }

  // Goal breakdown / sprint planner: e.g. "plan sprint for portfolio website"
  const planMatch = text.match(
    /^(?:plan|break\s*down|sprint(?:\s+for)?|roadmap\s+for)\s+(?:a\s+|an\s+|sprint\s+for\s+|project\s+for\s+|tasks?\s+for\s+)?(.+)$/i
  );
  if (planMatch) {
    const goal = planMatch[1].trim();
    return {
      type: 'plan_goal',
      goal,
      tasks: buildGoalPlanTasks(goal),
    };
  }

  // Exact or near-exact "create a task automatically" trigger
  if (
    /(auto(matically)?\s*(create|add|make|generate)|create\s+(a\s+)?task\s+auto(matically)?|generate\s+(a\s+)?task|surprise\s+me|auto\s+task)/i.test(
      lower
    )
  ) {
    return {
      type: 'create_task',
      isAuto: true,
      payload: generateAutoTask(),
    };
  }

  // Custom natural-language task creation: e.g. "create task Deploy backend high priority due tomorrow"
  const createMatch = text.match(
    /^(?:create|add|new|make|schedule)\s+(?:a\s+)?(?:task\s+)?(?:called\s+|named\s+|to\s+)?[:\-]?\s*(.+)$/i
  );

  if (createMatch) {
    let title = createMatch[1].trim();
    let priority = 'Medium';
    let status = 'Pending';
    let dueDate = null;

    // Extract priority (or auto-promote when urgent keyword automation is enabled)
    if (/\b(high|urgent|critical)\s*(priority)?\b/i.test(title)) {
      priority = 'High';
      title = title.replace(/\b(?:with\s+)?(high|urgent|critical)\s*(?:priority)?\b/gi, '');
    } else if (/\blow\s*(priority)?\b/i.test(title)) {
      priority = 'Low';
      title = title.replace(/\b(?:with\s+)?low\s*(?:priority)?\b/gi, '');
    } else if (/\bmedium\s*(priority)?\b/i.test(title)) {
      priority = 'Medium';
      title = title.replace(/\b(?:with\s+)?medium\s*(?:priority)?\b/gi, '');
    } else if (autoKeywordPriority && URGENT_KEYWORDS.test(title)) {
      priority = 'High';
    }

    // Extract status
    if (/\bin[\s-]progress\b/i.test(title)) {
      status = 'In Progress';
      title = title.replace(/\b(?:status\s+)?in[\s-]progress\b/gi, '');
    } else if (/\b(completed|done|finished)\b/i.test(title)) {
      status = 'Completed';
      title = title.replace(/\b(?:status\s+)?(completed|done|finished)\b/gi, '');
    }

    // Extract due date
    const isoMatch = title.match(/\b(?:due\s+(?:on\s+)?)?(\d{4}-\d{2}-\d{2})\b/i);
    const inDaysMatch = title.match(/\b(?:due\s+)?in\s+(\d+)\s+days?\b/i);

    if (isoMatch) {
      dueDate = isoMatch[1];
      title = title.replace(isoMatch[0], '');
    } else if (inDaysMatch) {
      dueDate = offsetDateISO(Number.parseInt(inDaysMatch[1], 10));
      title = title.replace(inDaysMatch[0], '');
    } else if (/\b(?:due\s+)?today\b/i.test(title)) {
      dueDate = offsetDateISO(0);
      title = title.replace(/\b(?:due\s+)?today\b/gi, '');
    } else if (/\b(?:due\s+)?tomorrow\b/i.test(title)) {
      dueDate = offsetDateISO(1);
      title = title.replace(/\b(?:due\s+)?tomorrow\b/gi, '');
    } else if (/\b(?:due\s+)?next\s+week\b/i.test(title)) {
      dueDate = offsetDateISO(7);
      title = title.replace(/\b(?:due\s+)?next\s+week\b/gi, '');
    }

    // Clean punctuation/extra whitespace
    title = title.replace(/[,;:\-]+$/g, '').replace(/\s{2,}/g, ' ').trim();

    if (!title) {
      return {
        type: 'create_task',
        isAuto: true,
        payload: generateAutoTask(),
      };
    }

    return {
      type: 'create_task',
      isAuto: false,
      payload: {
        title: title.slice(0, 120),
        description: `Created via TaskFlow Bot from command: "${text}"`,
        priority,
        status,
        dueDate,
      },
    };
  }

  return { type: 'unknown', text };
}
