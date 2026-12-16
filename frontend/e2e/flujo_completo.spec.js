// frontend/e2e/flujo_completo.spec.js
import { test, expect } from '@playwright/test';

test('Flujo E2E: Login y navegación por componentes C1, C2 y C3', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('text=I.E.P. "Señor de Arequipa"')).toBeVisible();
  await page.click('button[type="submit"]');
  await expect(page.locator('text=C1. Gestión Institucional')).toBeVisible();
  await page.click('text=C2. Alfabetización Digital');
  await expect(page.locator('text=Publicar Recurso')).toBeVisible();
  await page.click('text=C3. Seguridad y Auditoría');
  await expect(page.locator('text=Bitácora de Auditoría')).toBeVisible();
});