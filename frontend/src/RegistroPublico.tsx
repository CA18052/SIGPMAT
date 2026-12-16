import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { registrarVisitante } from './api';

const NO_COINCIDEN = 'Las contraseñas no coinciden.';

export default function RegistroPublico({
  onVolver,onCreada
}:{onVolver:()=>void;onCreada:(carnet:string)=>void}){
  const [carnet,setCarnet]=useState('');
  const [nombre,setNombre]=useState('');
  const [contrasena,setContrasena]=useState('');
  const [confirmar,setConfirmar]=useState('');
  const [error,setError]=useState('');
  const [procesando,setProcesando]=useState(false);

  const repeticion = useRef<HTMLInputElement>(null);
  const discordancia = error === NO_COINCIDEN;

  useEffect(() => {
    if (!discordancia) return;
    if (contrasena === confirmar) {
      setError('');
    }
  }, [discordancia, contrasena, confirmar]);

  async function registrar(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(procesando)return;
    setError('');
    if(!/^[A-Z]{2}[0-9]{5}$/.test(carnet)){
      setError('Introduce exactamente dos letras mayúsculas seguidas de cinco números.');
      return;
    }
    if (contrasena !== confirmar) {
      setError(NO_COINCIDEN);
      repeticion.current?.focus();
      repeticion.current?.scrollIntoView({ block: 'center' });
      return;
    }
    if(contrasena.length<12){setError('La contraseña debe contener al menos 12 caracteres.');return;}
    setProcesando(true);
    try{
      await registrarVisitante(carnet,contrasena,nombre.trim()||undefined);
      setContrasena('');setConfirmar('');
      onCreada(carnet);
    }catch(e){setError(e instanceof Error?e.message:'No fue posible registrar la cuenta.');}
    finally{setProcesando(false);}
  }

  return <div className="public-signup">
    <div className="eyebrow">CREAR CUENTA · LECTURA</div>
    <h2>Explora SIGPMAT</h2>
    <p className="muted intro">Crea una cuenta de <strong>solo lectura</strong> para consultar personal, departamentos y turnos. Usa datos ficticios y una contraseña exclusiva para esta demo.</p>
    <form onSubmit={registrar} className="login-form">
      <label className="field">Código de prueba
        <input required autoCapitalize="characters" autoComplete="username"
          value={carnet} maxLength={7} minLength={7} pattern="[A-Z]{2}[0-9]{5}"
          placeholder="AB12345" onChange={e=>setCarnet(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,''))}/>
        <span className="signup-hint">Elige dos letras y cinco números. No uses tu carnet real.</span>
      </label>
      <label className="field">Alias de prueba (opcional)
        <input value={nombre} maxLength={120} placeholder="Ejemplo: Visitante"
          autoComplete="off" onChange={e=>setNombre(e.target.value)}/>
      </label>
      <label className="field">Contraseña
        <input required type="password" autoComplete="new-password" minLength={12}
          maxLength={128} value={contrasena} placeholder="12 caracteres como mínimo"
          onChange={e=>setContrasena(e.target.value)}/>
      </label>
      <label className="field">Repetir contraseña
        <input required type="password" autoComplete="new-password"
          ref={repeticion} aria-invalid={discordancia}
          aria-describedby={discordancia ? 'registro-error' : undefined}
          value={confirmar} onChange={e=>setConfirmar(e.target.value)}/>
      </label>
      {error&&<div id="registro-error" className="alert" role="alert">{error}</div>}
      <button type="submit" className="button primary full" disabled={procesando}>
        {procesando?'Creando acceso…':'Crear cuenta de lectura'}
      </button>
    </form>
    <button type="button" className="button ghost full" onClick={onVolver}>Volver a iniciar sesión</button>
    <p className="signup-hint">Guarda el código para iniciar sesión. El registro no acredita identidad ni concede permisos administrativos.</p>
  </div>;
}
