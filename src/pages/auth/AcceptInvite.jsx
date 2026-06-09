import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { acceptInviteApi, getInviteInfoApi } from '../../api/auth.api';
import { useAuth } from '../../hooks/useAuth';

export default function AcceptInvite() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [info, setInfo] = useState({ email: '', companyName: '' });
  const [form, setForm] = useState({ fullName: '', password: '', confirmPassword: '' });

  useEffect(() => {
    getInviteInfoApi(token).then(setInfo);
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    const data = await acceptInviteApi(token, form);
    login({ token: data.token, tokenExpiresAt: data.tokenExpiresAt, user: data.user });
    navigate('/dashboard');
  };

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="mb-5 text-2xl font-bold">Accept Invite</h1>
      <form onSubmit={submit} className="space-y-3 rounded-xl bg-white p-6 shadow">
        <input className="w-full rounded border p-3" readOnly value={info.email} />
        <input className="w-full rounded border p-3" readOnly value={info.companyName} />
        <input className="w-full rounded border p-3" placeholder="Full Name" onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        <input className="w-full rounded border p-3" placeholder="Password" type="password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <input className="w-full rounded border p-3" placeholder="Confirm Password" type="password" onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
        <button className="w-full rounded bg-brand-500 p-3 font-semibold text-white">Activate account</button>
      </form>
    </main>
  );
}
