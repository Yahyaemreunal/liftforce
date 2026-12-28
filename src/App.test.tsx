import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { STORAGE_KEY } from './utils/storage';

describe('LiftForce App UI flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders seed data across all 4 bottom nav tabs, finishes a workout, and updates settings', async () => {
    render(<App />);

    // Initial tab: Antrenman
    expect(screen.getByText(/LiftForce/i)).toBeTruthy();
    expect(screen.getByText('Antrenman')).toBeTruthy();
    expect(screen.getByText('Programlar')).toBeTruthy();
    expect(screen.getByText('İlerleme')).toBeTruthy();
    expect(screen.getByText('Kilo')).toBeTruthy();

    // Start a workout from one of the program cards
    const startButtons = screen.getAllByRole('button', { name: /Antrenmanı Başlat|Göğüs \/ Ön Kol/i });
    fireEvent.click(startButtons[0]);

    // Active workout HUD & previous workout hint appear
    expect(screen.getByText('Bitir')).toBeTruthy();
    expect(screen.getAllByText(/Bir Önceki/i).length).toBeGreaterThan(0);

    // Complete first set -> triggers rest timer
    const completeButtons = screen.getAllByLabelText('Seti tamamlandı olarak işaretle');
    fireEvent.click(completeButtons[0]);
    expect(screen.getByText('Dinlenme Sayacı')).toBeTruthy();

    // Finish workout flow -> Confirm -> Summary modal
    fireEvent.click(screen.getByRole('button', { name: 'Bitir' }));
    expect(screen.getByText('Antrenmanı Bitir')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Kaydet ve Bitir' }));
    expect(screen.getByText('Antrenman Tamamlandı!')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Harika, Kapat' }));

    // Switched to İlerleme tab after closing summary
    expect(await screen.findByText('Aylık İlerleme & Analiz', {}, { timeout: 6000 })).toBeTruthy();
    expect(screen.getByText('Kas Grubu Dağılımı')).toBeTruthy();
    expect(screen.getByText('Hareket Bazlı Gelişim & 1RM')).toBeTruthy();

    // Switch to Programlar tab
    fireEvent.click(screen.getByRole('button', { name: 'Programlar' }));
    expect(screen.getByText('Haftalık Program')).toBeTruthy();
    expect(screen.getByText('Şablonlar')).toBeTruthy();

    // Switch to Kilo tab
    fireEvent.click(screen.getByRole('button', { name: 'Kilo' }));
    expect(await screen.findByText('Güncel Vücut Ağırlığı', {}, { timeout: 6000 })).toBeTruthy();
    expect(screen.getByText('Yeni Tartım Ekle')).toBeTruthy();

    // Open Settings and toggle accent color to Amber
    fireEvent.click(screen.getByLabelText('Ayarlar ve Yedekleme'));
    expect(screen.getByText('Ayarlar & Yedekleme')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Kehribar Turuncu/i }));

    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
    expect(saved.settings.accentColor).toBe('amber');
    expect(saved.activeDraft).toBeNull();
  });
});
