import { useState, useEffect, useCallback, useRef } from 'react';
import {
  fetchTasks,
  fetchTaskStats,
  updateTask as updateTaskApi,
  deleteTask as deleteTaskApi,
} from '../services/taskService';

// Lightweight in-memory stale-while-revalidate caches so switching tabs feels instant
// without replacing pages with a disturbing 1-second full-screen loader.
const tasksQueryCache = new Map();
let cachedStatsData = null;

function serializeParams(params = {}) {
  const ordered = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      if (params[key] !== '' && params[key] !== undefined && params[key] !== null) {
        acc[key] = params[key];
      }
      return acc;
    }, {});
  return JSON.stringify(ordered);
}

export function clearTaskCaches() {
  tasksQueryCache.clear();
  cachedStatsData = null;
}

export function useTasks(initialParams = {}, refreshKey = 0) {
  const [params, setParams] = useState(initialParams);
  const cacheKey = serializeParams(params);
  const initialCached = tasksQueryCache.get(cacheKey);

  const [tasks, setTasks] = useState(() => initialCached?.data || []);
  const [pagination, setPagination] = useState(
    () =>
      initialCached?.pagination || {
        page: 1,
        limit: initialParams.limit || 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      }
  );
  // Only true when we genuinely have ZERO cached data yet for this view
  const [loading, setLoading] = useState(() => !initialCached);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const latestKeyRef = useRef(cacheKey);

  useEffect(() => {
    latestKeyRef.current = cacheKey;
  }, [cacheKey]);

  const loadTasks = useCallback(
    async (overrideParams) => {
      const query = overrideParams ?? params;
      const key = serializeParams(query);
      const cached = tasksQueryCache.get(key);

      if (cached) {
        // Show cached data immediately — zero jarring flash
        setTasks(cached.data);
        setPagination(cached.pagination);
        setLoading(false);
        setIsRefreshing(true);
      } else {
        setIsRefreshing(true);
        setLoading((prev) => (tasks.length === 0 ? true : prev));
      }

      setError(null);
      try {
        const response = await fetchTasks(query);
        const nextData = response.data || [];
        const nextPagination = response.pagination || {
          page: 1,
          limit: query.limit || 10,
          total: nextData.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        };

        tasksQueryCache.set(key, {
          data: nextData,
          pagination: nextPagination,
          timestamp: Date.now(),
        });

        if (latestKeyRef.current === key) {
          setTasks(nextData);
          setPagination(nextPagination);
        }
      } catch (err) {
        if (latestKeyRef.current === key) {
          setError(err.message || 'Failed to load tasks.');
        }
      } finally {
        if (latestKeyRef.current === key) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params]
  );

  useEffect(() => {
    loadTasks();
  }, [loadTasks, refreshKey]);

  const updateParams = useCallback((partial) => {
    setParams((prev) => ({
      ...prev,
      ...partial,
    }));
  }, []);

  const quickStatusChange = useCallback(async (id, status) => {
    const res = await updateTaskApi(id, { status });
    return res.data;
  }, []);

  const removeTask = useCallback(async (id) => {
    await deleteTaskApi(id);
  }, []);

  return {
    tasks,
    pagination,
    loading,
    isRefreshing,
    error,
    params,
    setParams,
    updateParams,
    refetch: loadTasks,
    quickStatusChange,
    removeTask,
  };
}

export function useTaskStats(refreshKey = 0) {
  const [stats, setStats] = useState(() => cachedStatsData);
  const [loading, setLoading] = useState(() => !cachedStatsData);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadStats = useCallback(async () => {
    if (cachedStatsData) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await fetchTaskStats();
      cachedStatsData = data;
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshKey]);

  return {
    stats,
    loading,
    isRefreshing,
    error,
    refetch: loadStats,
  };
}
