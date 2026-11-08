import { useCallback, useState } from 'react';
import { INITIAL_VALUES } from '../constants/vente';
import { VALIDATORS } from '../utils/venteValidators';
import { venteService } from '../services/venteService';

export function useVenteForm(stepCount) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(0);
  // Sens de la navigation, pour que la transition d'étape aille dans le bon sens.
  const [direction, setDirection] = useState('forward');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [submitError, setSubmitError] = useState('');

  const setValue = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  }, []);

  const setDocuments = useCallback((name, file) => {
    setValues((v) => ({
      ...v,
      documents: { ...v.documents, [name]: file },
    }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  }, []);

  const setEngagement = useCallback((name, checked) => {
    setValues((v) => ({
      ...v,
      engagements: { ...v.engagements, [name]: checked },
    }));
    setErrors((e) => (e.engagements ? { ...e, engagements: undefined } : e));
  }, []);

  const validateStep = () => {
    const errs = VALIDATORS[step](values);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    setDirection('forward');
    if (validateStep()) setStep((s) => Math.min(s + 1, stepCount - 1));
  };

  const prev = () => {
    setDirection('back');
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  };

  const submit = async () => {
    if (!validateStep()) return;
    setStatus('loading');
    try {
      const body = venteService.buildVenteFormData(values, values.documents);
      await venteService.createVente(body);
      setStatus('success');
    } catch (err) {
      setSubmitError(err.message);
      setStatus('error');
    }
  };

  return {
    values,
    errors,
    step,
    direction,
    status,
    submitError,
    setValue,
    setDocuments,
    setEngagement,
    next,
    prev,
    submit,
  };
}
