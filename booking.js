import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase-config.js';

const configured = SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('YOUR-PROJECT') && !SUPABASE_PUBLISHABLE_KEY.startsWith('YOUR_');
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;
const form = document.getElementById('bookingForm');
const dateInput = document.getElementById('date');
const today = new Date();
dateInput.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  if (!supabase) {
    alert('Online booking is not connected yet. Please contact hello@laiba.pk to request an appointment.');
    return;
  }
  const button = form.querySelector('.submit');
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = 'Sending request…';
  const values = new FormData(form);
  const { error } = await supabase.from('bookings').insert({
    name: values.get('name').trim(),
    email: values.get('email').trim(),
    phone: values.get('phone').trim(),
    preferred_date: values.get('date'),
    preferred_time: values.get('time') || null,
    occasion: values.get('occasion') || null,
    notes: values.get('notes').trim() || null,
  });
  button.disabled = false;
  button.textContent = originalText;
  if (error) {
    alert('We could not send your request right now. Please try again in a moment or contact hello@laiba.pk.');
    console.error('Booking submission failed:', error.message);
    return;
  }
  document.getElementById('guestName').textContent = values.get('name').trim().split(/\s+/)[0];
  document.getElementById('formContent').style.display = 'none';
  document.getElementById('success').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
