import { profile } from '../data/profile';

export function About() {
  return (
    <article>
      <h1>Tentang {profile.name}</h1>
      <p>{profile.description}</p>

      <h2>Visi</h2>
      <p>{profile.vision}</p>

      <h2>Misi</h2>
      <ol>{profile.missions.map((m) => <li key={m}>{m}</li>)}</ol>

      <h2>Struktur Organisasi</h2>
      <ul>
        {profile.structure.map((s) => (
          <li key={s.role}><strong>{s.role}</strong> — {s.name}</li>
        ))}
      </ul>

      <h2>Kontak</h2>
      <ul>
        <li>Alamat: {profile.address}</li>
        <li>Telepon: {profile.phone}</li>
        <li>Email: {profile.email}</li>
        <li>Website: {profile.website}</li>
        <li>Jam Layanan: {profile.hours}</li>
      </ul>
    </article>
  );
}