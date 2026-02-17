import React, { useState, useEffect } from 'react';
import './App.css';

const BASE_URL = 'https://botfilter-h5ddh6dye8exb7ha.centralus-01.azurewebsites.net';
const YOUR_EMAIL = 'germinacher@gmail.com';

function JobItem({ job, candidateData }) {
  const [repoUrl, setRepoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!repoUrl.trim() || !repoUrl.includes('github.com')) {
      setError('Ingresa una URL válida de GitHub');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        uuid: candidateData.uuid,
        jobId: job.id,
        candidateId: candidateData.candidateId,
        applicationId: candidateData.applicationId,
        repoUrl: repoUrl.trim(),
      };

      console.log('Enviando:', payload);

      const response = await fetch(
        `${BASE_URL}/api/candidate/apply-to-job`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      console.log('Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Respuesta del servidor:', errorText);
        const errorData = errorText ? JSON.parse(errorText) : {};
        throw new Error(errorData.message || errorData.error || 'Error al enviar postulación');
      }

      const result = await response.json();
      console.log('Resultado:', result);
      
      if (result.ok) {
        setSuccess(true);
        setRepoUrl('');
      }
    } catch (err) {
      console.error('Error completo:', err);
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="job-item">
      <h3>{job.title}</h3>
      <p className="job-id">ID: {job.id}</p>

      <form onSubmit={handleSubmit} className="job-form">
        <input
          type="text"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="URL de tu repositorio en GitHub"
          className="job-input"
          disabled={isSubmitting || success}
        />

        <button
          type="submit"
          className="job-button"
          disabled={isSubmitting || success}
        >
          {isSubmitting ? 'Enviando...' : success ? '✓ Enviado' : 'Submit'}
        </button>

        {error && <div className="error-message">{error}</div>}
        {success && (
          <div className="success-message">
            ¡Postulación enviada exitosamente!
          </div>
        )}
      </form>
    </div>
  );
}

function App() {
  const [candidateData, setCandidateData] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCandidateAndJobs();
  }, []);

  const loadCandidateAndJobs = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const candidateResponse = await fetch(
        `${BASE_URL}/api/candidate/get-by-email?email=${encodeURIComponent(YOUR_EMAIL)}`
      );
      
      if (!candidateResponse.ok) {
        throw new Error('Error al obtener datos del candidato');
      }
      
      const candidate = await candidateResponse.json();
      console.log('Datos del candidato:', candidate);
      setCandidateData(candidate);

      const jobsResponse = await fetch(`${BASE_URL}/api/jobs/get-list`);
      
      if (!jobsResponse.ok) {
        throw new Error('Error al obtener posiciones');
      }
      
      const jobsList = await jobsResponse.json();
      console.log('Posiciones:', jobsList);
      setJobs(jobsList);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="app-container">
        <div className="app-loading">Cargando...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-container">
        <div className="app-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="app-header">
        <h1>Job Application Challenge</h1>
        {candidateData && (
          <p>
            {candidateData.firstName} {candidateData.lastName} ({candidateData.email})
          </p>
        )}
      </div>

      <div className="jobs-list">
        <h2>Posiciones Disponibles</h2>
        {jobs.map((job) => (
          <JobItem
            key={job.id}
            job={job}
            candidateData={candidateData}
          />
        ))}
      </div>
    </div>
  );
}

export default App;