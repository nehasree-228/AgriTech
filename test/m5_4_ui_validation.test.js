import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const FRONTEND_DIR = path.resolve('..', 'frontend');

describe('M5.4 Bug Fixing & Responsive UI Validation', () => {
  it('verifies production Vite build artifacts exist in frontend/dist', () => {
    const indexHtml = path.join(FRONTEND_DIR, 'dist', 'index.html');
    assert.ok(fs.existsSync(indexHtml), 'frontend/dist/index.html must exist after build');
    const html = fs.readFileSync(indexHtml, 'utf8');
    assert.ok(html.includes('AgriTech'), 'index.html should contain AgriTech title');
  });

  it('verifies responsive Tailwind breakpoints and mobile navigation in Navbar & Marketplace', () => {
    const navbarSrc = fs.readFileSync(path.join(FRONTEND_DIR, 'src', 'components', 'Navbar.jsx'), 'utf8');
    assert.ok(navbarSrc.includes('lg:hidden'), 'Navbar should include mobile hamburger menu');
    assert.ok(navbarSrc.includes('aria-label="Main navigation"'), 'Navbar should have accessible nav landmark');

    const marketSrc = fs.readFileSync(path.join(FRONTEND_DIR, 'src', 'pages', 'MarketplacePage.jsx'), 'utf8');
    assert.ok(marketSrc.includes('sm:grid-cols-2 lg:grid-cols-4'), 'Marketplace should use responsive grid columns');
  });

  it('verifies Three.js TerrainCanvas respects prefers-reduced-motion', () => {
    const terrainSrc = fs.readFileSync(
      path.join(FRONTEND_DIR, 'src', 'components', 'TerrainCanvas.jsx'),
      'utf8'
    );
    assert.ok(terrainSrc.includes('prefers-reduced-motion'), 'TerrainCanvas must respect reduced motion');
    assert.ok(terrainSrc.includes('renderer.dispose()'), 'TerrainCanvas must clean up WebGL renderer');
  });
});
