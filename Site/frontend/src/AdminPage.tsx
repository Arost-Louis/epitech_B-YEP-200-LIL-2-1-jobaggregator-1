import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import Header from './components/header';
import './AdminPage.css';
import Footer from "./components/Footer";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface JobOffer {
  id: number;
  title: string;
  companyId: string;
  contractTypes: string;
}

function Admin() {
  const [activeTab, setActiveTab] = useState<'users' | 'jobs'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [jobs, setJobs] = useState<JobOffer[]>([]);
  const navigate = useNavigate();

  const token = sessionStorage.getItem("token");
  const VITE_BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    const fetchData = async () => {
      if (!token) { navigate('/login'); return; }
      try {
        const headers = { Authorization: `Bearer ${token}` };

        const usersRes = await fetch(`${VITE_BACKEND_URL}/admin/users`, { headers });
        if (usersRes.status === 403) { navigate('/homepage'); return; }
        if (usersRes.ok) setUsers(await usersRes.json());

        const jobsRes = await fetch(`${VITE_BACKEND_URL}/admin/jobs`, { headers });
        if (jobsRes.ok) setJobs(await jobsRes.json());
      } catch (error) {
        console.error(error);
      }
    };
    fetchData();
  }, [token]);

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredJobs = jobs.filter(job => 
    job.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    job.companyId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleupdateJob = async () => {
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/admin/import-jobs`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      alert("Import lancé en arrière-plan.");
    } catch (error) {
      console.error("Erreur lors du lancement de l'import :", error);
    }
  }


  const handleRoleChange = async (id: number, newRole: string) => {
    if (!window.confirm(`Changer le rôle en "${newRole}" ?`)) return;
    try {
      const res = await fetch(`${VITE_BACKEND_URL}/admin/users/${id}/role`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === id ? { ...u, role: newRole } : u));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if(window.confirm("Confirmer la suppression ?")) {
      const endpoint = activeTab === 'users' ? `/admin/users/${id}` : `/admin/jobs/${id}`;
      try {
        const res = await fetch(`${VITE_BACKEND_URL}${endpoint}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.ok) {
          if (activeTab === 'users') setUsers(users.filter(u => u.id !== id));
          if (activeTab === 'jobs') setJobs(jobs.filter(j => j.id !== id));
        }
      } catch (error) {
        console.error(error);
      }
    }
  };

  return (
    <div className="admin-page">
      <Header />
      <div className="admin-container">
        <div className="admin-header-section">
          <h2>Panneau d'Administration</h2>
          <div className="flex flex-col items-end gap-2">
            <input
              type="text"
              className="search-input"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
            onClick={handleupdateJob}
              className="bg-[#012ec9] w-fit p-2 rounded-none hover:scale-105 transition-all duration-300"
            >
              Rafraichir les offres
            </button>
          </div>
        </div>

        <div className="admin-tabs">
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => { setActiveTab('users'); setSearchQuery(''); }}
          >
            Utilisateurs
          </button>
          <button 
            className={`tab-btn ${activeTab === 'jobs' ? 'active' : ''}`}
            onClick={() => { setActiveTab('jobs'); setSearchQuery(''); }}
          >
            Offres d'emploi
          </button>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              {activeTab === 'users' ? (
                <tr>
                  <th>ID</th>
                  <th>Pseudo</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Actions</th>
                </tr>
              ) : (
                <tr>
                  <th>ID</th>
                  <th>Titre de l'offre</th>
                  <th>Entreprise</th>
                  <th>Contrat</th>
                  <th>Actions</th>
                </tr>
              )}
            </thead>
            <tbody>
              {activeTab === 'users' && filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>#{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <select
                      value={user.role || 'user'}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className={`badge badge-${user.role || 'user'}`}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                      <option value="entreprise">entreprise</option>
                    </select>
                  </td>
                  <td className="actions-cell">
                    <button className="action-btn delete" onClick={() => handleDelete(user.id)}>Supprimer</button>
                  </td>
                </tr>
              ))}

              {activeTab === 'jobs' && filteredJobs.map(job => (
                <tr key={job.id}>
                  <td>#{job.id}</td>
                  <td>{job.title}</td>
                  <td>{job.companyId}</td>
                  <td>{job.contractTypes}</td>
                  <td className="actions-cell">
                    <button className="action-btn delete" onClick={() => handleDelete(job.id)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Admin;