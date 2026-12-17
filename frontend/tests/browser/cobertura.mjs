import { probarTurnos } from './turnos.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const origin = 'http://localhost';
const totales = { turnos: 4, abiertos: 3, cancelados: 1, cupos: 3, cubiertos: 1, faltantes: 2 };
const nombre = 'Cirugía General y Hospitalización';
const fixtures = {
  '/api/auth/login': {
    token_type: 'Bearer', access_token: 'local-test', expires_in_seconds: 900,
    usuario: { id_usuario: '1', nombre_usuario: 'QA00001', roles: ['VISITANTE_LECTURA'] }
  },
  '/api/departamentos': { departamentos: [] },
  '/api/empleados': { empleados: [] },
  '/api/aura/estado': { habilitada: false },
  '/api/reportes/cobertura': {
    desde: '2026-12-01', hasta: '2026-12-02', porcentaje: 60, nota: 'Ensayo',
    totales: { turnos: 7, abiertos: 5, cancelados: 2, cupos: 10, cubiertos: 6, faltantes: 4 },
    departamentos: [
      { ...totales, id_departamento: '1', departamento: nombre },
      { id_departamento: '2', departamento: 'Pediatría', turnos: 2, abiertos: 2,
        cancelados: 0, cupos: 7, cubiertos: 5, faltantes: 2 },
      { id_departamento: '3', departamento: 'Consulta', turnos: 1, abiertos: 0,
        cancelados: 1, cupos: 0, cubiertos: 0, faltantes: 0 }
    ]
  }
};

async function check(page, width, screen) {
  const findings = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
    });
    return result.violations.map(rule => [rule.id, rule.nodes.map(node => node.target)]);
  });
  assert.deepEqual(findings, [], screen + ' a ' + width + ' px');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
}

async function testViewport(browser, width, timezoneId, instant, expectedFrom, expectedTo) {
  const page = await browser.newPage({
    timezoneId, viewport: { width, height: 800 }, reducedMotion: 'reduce', serviceWorkers: 'block'
  });
  page.setDefaultTimeout(8000);
  const writes = [];
  // Responder desde archivos compilados y datos sintéticos. Nunca salir a la red.
  await page.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    if (req.method() !== 'GET') writes.push(path);
    if (url.origin !== origin) return route.abort();
    if (path === '/api/reportes/cobertura') {
      const desde = url.searchParams.get('desde');
      const hasta = url.searchParams.get('hasta');
      if (desde === '2026-10-01' && hasta === '2026-10-02') return route.fulfill({ json: fixtures[path] });
      if (desde === '2026-11-01' && hasta === '2026-11-02') {
        return route.fulfill({ status: 503, json: { error: 'Error de prueba' } });
      }
      return route.fulfill({ json: { ...fixtures[path], desde, hasta } });
    }
    if (Object.hasOwn(fixtures, path)) return route.fulfill({ json: fixtures[path] });
    if (path === '/') return route.fulfill({ path: 'dist/index.html' });
    if (/^\/assets\/[\w.-]+\.(css|js)$/.test(path)) return route.fulfill({ path: 'dist' + path });
    return route.abort();
  });
  await page.clock.setFixedTime(new Date(instant));
  await page.goto(origin);
  const button = name => page.getByRole('button', { name });
  const create = button('Crear cuenta de lectura');
  await create.waitFor();
  await page.addScriptTag({ path: axe });
  await check(page, width, 'Acceso');
  await create.press('Enter');
  const inputs = page.locator('input');
  await inputs.nth(3).waitFor();
  await check(page, width, 'Registro');
  await inputs.first().fill('QA00001');
  await inputs.nth(2).fill('clave-ficticia-01');
  await inputs.nth(3).fill('clave-ficticia-02');
  await create.press('Enter');
  const alert = page.getByRole('alert');
  assert.match(await alert.innerText(), /no coinciden/);
  assert.ok(await inputs.nth(3).evaluate(field => field === document.activeElement));
  await inputs.nth(3).fill('clave-ficticia-01');
  await alert.waitFor({ state: 'detached' });
  await button('Volver a iniciar sesión').press('Enter');
  await button(/Ingresar al sistema/).waitFor();
  await inputs.first().fill('QA00001');
  await inputs.last().fill('solo-ensayo-local');
  await button(/Ingresar al sistema/).press('Enter');
  if (width < 900) await button('Abrir menú de navegación').press('Enter');
  await button(/Reportes y análisis/).press('Enter');
  const download = button('Descargar CSV');
  await download.waitFor();
  const from = page.getByLabel('Desde', { exact: true });
  const to = page.getByLabel('Hasta', { exact: true });
  assert.equal(await from.inputValue(), expectedFrom);
  assert.equal(await to.inputValue(), expectedTo);
  const source = await page.locator('.report-data-source').textContent();
  assert.ok(source.includes(expectedFrom + ' al ' + expectedTo));
  const query = button('Consultar');
  await from.fill('2026-10-01');
  await to.fill('2026-10-02');
  await page.getByText(/Pulsa Consultar/).waitFor();
  assert.equal(await download.count(), 0);
  await query.click();
  await page.getByText(/no corresponde al período/).waitFor();
  assert.equal(await download.count(), 0);
  await from.fill('2026-11-01');
  await to.fill('2026-11-02');
  await query.click();
  await page.getByText('Error de prueba').waitFor();
  assert.equal(await download.count(), 0, 'No se debe exportar el período anterior tras un fallo');
  assert.equal(await page.locator('.report-metrics').count(), 0);
  await from.fill('2026-12-01');
  await to.fill('2026-12-02');
  await query.click();
  await download.waitFor();
  await check(page, width, 'Cobertura');
  const region = page.getByRole('region', { name: 'Resumen departamental' });
  // 6 de 10 cupos, no el promedio de los porcentajes departamentales.
  assert.deepEqual(await page.locator('.report-metric strong').allTextContents(), ['7', '10', '6', '4']);
  assert.equal(await page.locator('.report-ring strong').textContent(), '60%');
  assert.deepEqual(await region.locator('tbody tr').evaluateAll(rows =>
    rows.map(row => Array.from(row.cells, cell => cell.textContent))
  ), [
    [nombre, '4', '3', '1', '2', '33%'],
    ['Pediatría', '2', '7', '5', '2', '71%'],
    ['Consulta', '1', '0', '0', '0', 'Sin cupos']
  ]);
  const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
  assert.equal(file.suggestedFilename(), 'SIGPMAT_Cobertura_2026-12-01_2026-12-02.csv');
  const rows = (await readFile(await file.path(), 'utf8')).split('\r\n');
  assert.equal(rows[1], '"' + nombre + '";"4";"3";"1";"3";"1";"2";"33"');
  assert.equal(rows.length, 5);
  assert.equal(rows[2], '"Pediatría";"2";"2";"0";"7";"5";"2";"71"');
  assert.equal(rows[3], '"Consulta";"1";"0";"1";"0";"0";"0";"0"');
  assert.equal(rows[4], '"TOTAL";"7";"5";"2";"10";"6";"4";"60"');
  await page.keyboard.press('Tab');
  assert.ok(await region.evaluate(el => el === document.activeElement));
  if (width < 900) {
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.activeElement.scrollLeft > 0);
  }
  if (width === 1280) {
    const areas = Array.from({ length: 50 }, (_, index) => ({
      ...totales, id_departamento: String(index + 1),
      departamento: 'Área ' + String(index + 1).padStart(2, '0') + ' · Cirugía General y Hospitalización de Especialidades',
      ...(index === 49 ? { cupos: 0, cubiertos: 0, faltantes: 0 } : {})
    }));
    await page.route('**/api/reportes/cobertura?*', route => route.fulfill({ json: {
      desde: '2026-12-01', hasta: '2026-12-03', porcentaje: 33, departamentos: areas,
      totales: { turnos: 200, abiertos: 150, cancelados: 50, cupos: 147, cubiertos: 49, faltantes: 98 }
    } }));
    await to.fill('2026-12-03');
    await query.click();
    await region.getByText(areas[49].departamento).waitFor();
    await page.evaluate(() => { window.print = () => { window.printCalled = true; }; });
    await page.getByRole("button", { name: "Imprimir / Guardar PDF" }).click();
    assert.equal(await page.evaluate(() => window.printCalled), true);
    await page.emulateMedia({ media: 'print' });
    await page.setViewportSize({ width: 688, height: 1017 });
    await page.pdf({ format: 'A4', preferCSSPageSize: true, path: process.env.PRINT_PDF });
    const firstProgress = page.locator('.report-progress-item').first();
    assert.equal(await firstProgress.evaluate(el => getComputedStyle(el).breakInside), 'avoid');
    assert.equal(await region.locator('tbody tr').count(), 50);
    assert.equal(await region.locator('th').count(), 6);
    assert.equal(await download.isVisible(), false);
    assert.equal(await region.evaluate(el => el.scrollWidth <= el.clientWidth), true);
  }
  if (width === 1280) {
    await page.emulateMedia({ media: 'screen' });
    await page.setViewportSize({ width, height: 720 });
  } else {
    await button('Abrir menú de navegación').click();
  }
  await button('Cerrar sesión').click();
  await button(/Ingresar al sistema/).waitFor();
  assert.deepEqual(writes, ['/api/auth/login']);
  await page.close();
  console.log('OK', width, 'px');
}

const browser = await chromium.launch(process.env.CHROME_BIN
  ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
try {
  console.log('Chromium', browser.version());
  for (const zone of ['America/El_Salvador', 'Europe/Madrid', 'Asia/Tokyo']) {
    await probarTurnos(browser, zone);
  }
  // Mismo instante antes de medianoche en El Salvador y cambio de año en Madrid.
  for (const [width, zone] of [[320, 'America/El_Salvador'], [390, 'Europe/Madrid']]) {
    await testViewport(browser, width, zone, '2027-01-01T03:00:00Z', '2026-12-24', '2027-01-30');
  }
  await testViewport(browser, 1280, 'UTC', '2028-03-01T05:59:59Z', '2028-02-22', '2028-03-30');
} finally {
  await browser.close();
}
