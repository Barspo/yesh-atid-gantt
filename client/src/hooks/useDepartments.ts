import { useState, useEffect } from 'react';
import { Department } from '../types';
import { api } from '../api';

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDepartments().then(data => {
      setDepartments(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return { departments, loading };
}
