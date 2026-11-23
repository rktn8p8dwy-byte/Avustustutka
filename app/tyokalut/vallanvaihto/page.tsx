'use client';

import { type ChangeEvent, type FormEvent, useRef, useState } from 'react';

export default function VallanvaihtoPage() {
  const [minutes, setMinutes] = useState('');
  const importSequence = useRef(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setError('');
    setMessage('');
    const sequence = ++importSequence.current;
    if (!file) return;

    if (!/\.(txt|md)$/i.test(file.name)) {
      setError('Tässä esiversiossa voit tuoda vain .txt- tai .md-tiedoston. PDF-tiedostojen käsittelyä ei ole vielä toteutettu.');
      event.target.value = '';
      return;
    }

    // Limit the file before reading it into browser memory. A large file must not
    // silently overwrite a draft or freeze a phone on low memory.
    if (file.size > 200_000) {
      setError('Tiedosto on liian suuri (enintään 200 kt). Liitä tarvittaessa lyhyempi teksti.');
      event.target.value = '';
      return;
    }
    void file.text().then((text) => {
      if (sequence !== importSequence.current) return;
      if (text.length > 200_000) {
        setError('Tiedoston teksti on liian pitkä (enintään 200 000 merkkiä).');
        return;
      }
      setMinutes(text);
    }).catch(() => {
      if (sequence !== importSequence.current) return;
      setError('Tiedostoa ei voitu lukea. Voit myös liittää pöytäkirjan tekstin alla olevaan kenttään.');
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!minutes.trim()) {
      setError('Lisää pöytäkirjan teksti.');
      return;
    }
    if (minutes.length > 200_000) {
      setError('Teksti on liian pitkä.');
      return;
    }
    setMessage('Teksti tarkistettu vain tällä laitteella. Merkkejä: ' + minutes.length +
      '. Tekstiä ei lähetetty palvelimelle eikä tallennettu.');
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl bg-slate-50 p-6 font-sans text-slate-900 md:p-10">
      <a className="text-sm font-medium text-indigo-800 underline" href="/">← Takaisin etusivulle</a>
      <header className="my-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-indigo-800">Tirehtöörin työkalu</p>
        <h1 className="text-3xl font-bold">Vallanvaihdoksen pöytäkirja</h1>
        <p className="mt-3 text-slate-600">
          Tuo pöytäkirjan tekstiversio tai liitä teksti kenttään. Tämä esiversio tarkistaa tekstin pituuden paikallisesti. Tekstiä ei lähetetä palvelimelle, analysoida eikä siitä muodosteta PRH-ilmoitusta.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="minutes-file" className="mb-2 block font-semibold">Tuo tekstitiedosto (.txt tai .md)</label>
          <input id="minutes-file" type="file" accept=".txt,.md,text/plain,text/markdown" onChange={handleFileChange} className="block w-full text-sm" />
          <p className="mt-2 text-sm text-slate-500">PDF-tiedostojen luku ei ole vielä käytössä.</p>
        </div>
        <div>
          <label htmlFor="minutes" className="mb-2 block font-semibold">Pöytäkirjan teksti</label>
          <textarea id="minutes" value={minutes} onChange={(event) => { ++importSequence.current; setMinutes(event.target.value); setMessage(''); setError(''); }} rows={10} maxLength={200_000} required placeholder="Liitä tähän pöytäkirjan teksti. Älä lisää tarpeettomia henkilötietoja." className="w-full rounded-xl border border-slate-300 p-3" />
          <p className="mt-1 text-right text-xs text-slate-500">{minutes.length} / 200 000 merkkiä</p>
        </div>
        <button type="submit" disabled={!minutes.trim()} className="rounded-xl bg-indigo-900 px-5 py-3 font-semibold text-white disabled:opacity-50">
          Tarkista teksti paikallisesti
        </button>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{message}</p>}
      </form>
      <p className="mt-5 text-sm text-slate-500">Vältä tarpeettomia henkilötietoja. Teksti pysyy selaimessa eikä sitä lähetetä palvelimelle. Sulje sivu poistaaksesi syöttämäsi tekstin.</p>
    </main>
  );
}
