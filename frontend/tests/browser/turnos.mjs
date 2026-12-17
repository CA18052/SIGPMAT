import assert from 'node:assert/strict';

export async function probarTurnos(browser, timezoneId) {
  const page = await browser.newPage({ timezoneId, serviceWorkers: 'block', reducedMotion: 'reduce' });
  page.setDefaultTimeout(6000);
  const origin = 'http://localhost';
  const writes = [];
  const fixtures = {
    '/api/auth/login': {
      token_type: 'Bearer', access_token: 'local-test', expires_in_seconds: 900,
      usuario: { id_usuario: '1', nombre_usuario: 'qa.admin', roles: ['ADMIN_GENERAL'] }
    },
    '/api/auth/confirmar-operacion': { confirmacion: 'solo-prueba' },
    '/api/departamentos': { departamentos: [{ id_departamento: '1', nombre: 'Área de prueba', codigo: 'QA' }] },
    '/api/cargos': { cargos: [{ id_cargo: '2', nombre: 'Cargo de prueba' }] },
    '/api/especialidades': { especialidades: [] },
    '/api/empleados': { empleados: [] },
    '/api/aura/estado': { habilitada: false }
  };
  let turno;
  await page.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin) return route.abort();
    const path = url.pathname;
    if (Object.hasOwn(fixtures, path)) return route.fulfill({ json: fixtures[path] });
    if (path === '/api/turnos' && req.method() === 'GET') {
      return route.fulfill({ json: { turnos: turno ? [turno] : [] } });
    }
    if (path === '/api/turnos/1' && req.method() === 'GET') {
      return route.fulfill({ json: { turno, requerimientos: [{ ...turno, id_requerimiento: '1', cargo: 'Cargo de prueba' }], asignaciones: [] } });
    }
    if ((path === '/api/turnos' && req.method() === 'POST') ||
        (path === '/api/turnos/1' && req.method() === 'PATCH')) {
      const data = req.postDataJSON();
      writes.push([req.method(), data.inicio_at, data.fin_at]);
      turno = { ...data, id_turno: '1', departamento: 'Área de prueba', estado: 'abierto', cupos_ocupados: 0 };
      return route.fulfill({ json: { turno } });
    }
    if (path === '/') return route.fulfill({ path: 'dist/index.html' });
    if (/^\/assets\/[\w.-]+\.(css|js)$/.test(path)) return route.fulfill({ path: 'dist' + path });
    return route.abort();
  });
  await page.clock.setFixedTime(new Date('2028-03-25T03:30:00Z'));
  await page.goto(origin);
  const button = name => page.getByRole('button', { name });
  await page.locator('input').first().fill('qa.admin');
  await page.locator('input[type=password]').fill('clave-ficticia');
  await button(/Ingresar al sistema/).click();
  await button(/Turnos y cobertura/).click();
  await button(/Crear turno/).click();
  const dates = page.locator('input[type=datetime-local]');
  const values = () => dates.evaluateAll(fields => fields.map(field => field.value));
  const defaults = await values();
  const selects = page.locator('.shift-form select');
  await selects.nth(0).selectOption('1');
  await selects.nth(1).selectOption('2');
  await selects.nth(2).selectOption('nocturno');
  // La hora final cae en el salto de horario de Madrid, pero existe en El Salvador.
  const entered = ['2028-03-25T21:30', '2028-03-26T02:30'];
  await dates.first().fill(entered[0]);
  await dates.last().fill(entered[1]);
  const save = async name => {
    await button(name).click();
    await page.locator('input[type=password]').fill('clave-ficticia');
    await button('Confirmar operación').click();
  };
  await save('Guardar turno');
  const detail = page.getByRole('dialog', { name: 'Detalle del turno' });
  await detail.waitFor();
  const display = await detail.locator('p.muted').first().innerText();
  await button('Editar turno').click();
  const edited = await values();
  await save('Guardar cambios');
  await page.getByText(/Turno actualizado correctamente/).waitFor();
  const utc = ['2028-03-26T03:30:00.000Z', '2028-03-26T08:30:00.000Z'];
  assert.deepEqual(writes, [['POST', ...utc], ['PATCH', ...utc]], timezoneId);
  assert.deepEqual(defaults, ['2028-03-25T08:00', '2028-03-25T16:00'], timezoneId);
  assert.deepEqual(edited, entered, timezoneId);
  assert.match(display, /Hora de El Salvador.*09:30.*02:30/);
  assert.match(await page.locator('.shift-date').first().innerText(), /09:30/);
  await page.close();
  console.log('Turnos OK', timezoneId);
}
