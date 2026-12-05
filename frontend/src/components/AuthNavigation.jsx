import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { profilePath, useAuth } from "./AuthProvider.jsx";

export default function AuthNavigation() {
  const { user, isLoading, isCheckingSession, notice, error: sessionError, logout } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleLogout() {
    setIsProcessing(true);
    setError('');
    try {
      await logout();
      navigate('/giris', { state: { loggedOut: true } });
    } catch (failure) {
      setError(failure.message);
    } finally { setIsProcessing(false); }
  }

  return <div className="navigation-group">
    <nav className="main-navigation" aria-label="Ana menü">
      {user?.role !== 'Company' && <>
        <NavLink className="nav-link" to="/staj-ilanlari">Staj İlanları</NavLink>
        {user?.role !== 'Student' && <NavLink className="nav-link" to="/sirketler">Şirketler</NavLink>}
      </>}
      {isLoading ? <span className="nav-status" role="status">Oturum denetleniyor…</span> : user ? (
        <>
          {user.role === 'Company' && <NavLink className="nav-link" to="/sirket/ilanlar">İlanlarım</NavLink>}
          {user.role === 'Company' && <NavLink className="nav-link" to="/sirket/basvurular">Gelen başvurular</NavLink>}
          {user.role === 'Company' && <NavLink className="nav-link" to={profilePath(user.role)}>Şirket profili</NavLink>}
          {user.role === 'Company' && <NavLink className="nav-link" to="/sirket/gecmis-ilanlar">Geçmiş ilanlar</NavLink>}
          {user.role === 'Company' && <NavLink className="nav-link" to="/sirket/taslak-ilanlar">Taslak ilanlar</NavLink>}
          {user.role === 'Student' && <>
            <NavLink className="nav-link" to="/ogrenci/ozgecmisler">Özgeçmişler</NavLink>
            <NavLink className="nav-link" to="/ogrenci/basvurular">Başvurular</NavLink>
            <NavLink className="nav-link" to="/sirketler">Şirketler</NavLink>
            <NavLink className="nav-link" to={profilePath(user.role)}>Profil</NavLink>
          </>}
          <button className="nav-button" type="button" onClick={handleLogout} disabled={isProcessing || isCheckingSession}>{isProcessing ? 'Çıkış yapılıyor…' : user.role === 'Student' ? 'Çıkış Yap' : 'Çıkış yap'}</button>
        </>
      ) : (
        <>
          <NavLink className="nav-link" to="/giris">Giriş Yap</NavLink>
          <NavLink className="nav-button primary-action" to="/kayit/ogrenci">Hesap Oluştur</NavLink>
        </>
      )}
    </nav>
    {user && notice && <p className="nav-status" role="status">{notice}</p>}
    {(error || sessionError) && <p className="nav-error" role="alert">{error || sessionError}</p>}
  </div>;
}

