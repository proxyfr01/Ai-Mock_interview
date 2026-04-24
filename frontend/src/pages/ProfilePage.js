import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const EXPERIENCE_OPTIONS = ['fresher', 'junior', 'mid', 'senior', 'lead'];

const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    experience: user?.experience || 'fresher',
    skills: user?.skills?.join(', ') || '',
    phone: user?.contact?.phone || '',
    location: user?.contact?.location || '',
    linkedIn: user?.contact?.linkedIn || '',
    github: user?.contact?.github || '',
    portfolio: user?.contact?.portfolio || '',
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwLoading, setPwLoading] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await authAPI.updateProfile({
        name: form.name,
        bio: form.bio,
        experience: form.experience,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        contact: {
          phone: form.phone,
          location: form.location,
          linkedIn: form.linkedIn,
          github: form.github,
          portfolio: form.portfolio,
        },
      });
      updateUser(data.user);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setPwLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setChangingPassword(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPwLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    background: 'var(--bg-input)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    outline: 'none',
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700 }}>Profile & Settings</h1>
      </div>

      {/* Profile Card */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px', height: '56px',
              borderRadius: '50%',
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: 'white',
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>{user?.name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{user?.email}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {editing ? (
              <>
                <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                <button className="btn btn-primary btn-sm" onClick={handleSaveProfile} disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </>
            ) : (
              <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>Edit Profile</button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Stats */}
          <div style={{ display: 'flex', gap: '24px', padding: '16px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: 'var(--accent-primary)' }}>{user?.totalInterviews || 0}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Interviews</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: 'var(--accent-secondary)' }}>{user?.averageScore || 0}%</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Avg Score</div>
            </div>
          </div>

          {editing ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input style={inputStyle} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Experience Level</label>
                  <select className="form-select" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })}>
                    {EXPERIENCE_OPTIONS.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-textarea" rows={3} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Tell us about yourself..." />
              </div>
              <div className="form-group">
                <label className="form-label">Skills (comma-separated)</label>
                <input style={inputStyle} value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} placeholder="React, Node.js, DSA, System Design..." />
              </div>
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
                <p style={{ fontSize: '0.75rem', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '12px' }}>Contact Details</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {[['Phone', 'phone'], ['Location', 'location'], ['LinkedIn URL', 'linkedIn'], ['GitHub URL', 'github'], ['Portfolio URL', 'portfolio']].map(([label, field]) => (
                    <div key={field} className="form-group">
                      <label className="form-label">{label}</label>
                      <input style={inputStyle} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            // View Mode
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {user?.bio && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{user.bio}</p>}
              {user?.skills?.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {user.skills.map(s => <span key={s} className="badge badge-primary" style={{ fontSize: '0.75rem' }}>{s}</span>)}
                </div>
              )}
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {user?.contact?.phone && <span>📱 {user.contact.phone}</span>}
                {user?.contact?.location && <span>📍 {user.contact.location}</span>}
                {user?.experience && <span className="badge badge-teal">{user.experience}</span>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Change Password */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: changingPassword ? '20px' : '0' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>Password</h3>
            {!changingPassword && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>Change your account password</p>}
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => setChangingPassword(!changingPassword)}>
            {changingPassword ? 'Cancel' : 'Change Password'}
          </button>
        </div>
        {changingPassword && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', animation: 'fadeIn 0.25s ease' }}>
            {[['Current Password', 'currentPassword'], ['New Password', 'newPassword'], ['Confirm New Password', 'confirmPassword']].map(([label, field]) => (
              <div key={field} className="form-group">
                <label className="form-label">{label}</label>
                <input type="password" style={{ ...inputStyle }} value={pwForm[field]} onChange={e => setPwForm({ ...pwForm, [field]: e.target.value })} />
              </div>
            ))}
            <button className="btn btn-primary" onClick={handleChangePassword} disabled={pwLoading}>
              {pwLoading ? 'Saving...' : 'Update Password'}
            </button>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="card" style={{ borderColor: 'rgba(247,106,124,0.2)', background: 'rgba(247,106,124,0.03)' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--accent-danger)', marginBottom: '8px' }}>Danger Zone</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Log out of your current session</p>
          <button className="btn btn-danger btn-sm" onClick={logout}>Logout</button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
