// Pays a pending order. The payment page is made on click: MyFatoorah links die after 3 days, so a
// stored link is never shown to the payer.
import { useState, type ReactNode } from 'react';
import { startPayment } from '../pages/account/Checkout';
import { useT } from '../i18n';
import { useToast } from './Toast';
import { Spinner } from './PageLoader';

export function PayButton({ orderId, className, children }: { orderId: string; className: string; children: ReactNode }) {
  const { t } = useT();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const pay = async () => {
    setBusy(true);
    try {
      await startPayment(orderId);
    } catch {
      toast(t('checkout.unavailable'), 'error');
      setBusy(false);
    }
  };
  return (
    <button type="button" className={className} disabled={busy} onClick={pay}>
      {busy ? <Spinner small /> : children}
    </button>
  );
}
