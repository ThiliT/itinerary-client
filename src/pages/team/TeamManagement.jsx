import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { changeRoleApi, inviteUserApi, listUsersApi, setUserStatusApi } from '../../api/admin.api';

export default function TeamManagement() {
  const queryClient = useQueryClient();
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'editor' });
  const [inviteLink, setInviteLink] = useState('');
  const { data } = useQuery({ queryKey: ['users'], queryFn: listUsersApi });
  const users = data?.users || [];

  const invite = async (e) => {
    e.preventDefault();
    const response = await inviteUserApi(inviteForm);
    setInviteLink(response.inviteLink);
    queryClient.invalidateQueries({ queryKey: ['users'] });
    toast.success('Invitation created');
  };

  return (
    <section className="rounded-2xl bg-white p-6 pt-20 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold">Team Management</h1>
      <form onSubmit={invite} className="mb-4 grid grid-cols-[1fr_180px_140px] gap-2 rounded-xl border p-3">
        <input className="rounded border p-2" placeholder="User email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} />
        <select className="rounded border p-2" value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}>
          <option value="editor">Editor</option>
          <option value="viewer">Viewer</option>
        </select>
        <button type="submit" className="rounded bg-brand-500 px-4 py-2 text-white">Invite User</button>
      </form>
      {inviteLink && (
        <div className="mb-4 rounded border border-emerald-200 bg-emerald-50 p-3 text-sm">
          Invite Link: <span className="font-medium">{inviteLink}</span>
        </div>
      )}
      <table className="w-full text-left">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id} className="border-t">
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>
                <select
                  className="rounded border p-1"
                  value={u.role}
                  onChange={async (e) => {
                    await changeRoleApi(u._id, e.target.value);
                    queryClient.invalidateQueries({ queryKey: ['users'] });
                  }}
                >
                  <option value="owner">Owner</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
              </td>
              <td>
                <button
                  className="rounded border px-2 py-1 text-xs"
                  onClick={async () => {
                    await setUserStatusApi(u._id, !u.isActive);
                    queryClient.invalidateQueries({ queryKey: ['users'] });
                  }}
                >
                  {u.isActive ? 'Active' : 'Pending'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
