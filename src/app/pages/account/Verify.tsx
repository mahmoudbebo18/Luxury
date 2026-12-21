// What a partner's cashier sees after scanning a member's QR: name, number, status, end date and the
// company, never the phone or email (get_member_card is public by design), then the member's available
// coupons, each redeemed with the partner's PIN (or a device remembered for 12 hours). From Dasman's MemberCheck.
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { supabase } from '../../../lib/supabase';
import { useT } from '../../i18n';
import { Icon } from '../../components/Icon';
import { Alert, TextField } from '../../components/Field';
import { Modal } from '../../components/Modal';
import { EmptyState } from '../../components/States';
import { Spinner } from '../../components/PageLoader';
import { formatDate, formatMoney, formatTime } from '../../lib/format';

type CardCoupon = { id: string; code: string; title: string; value: number; partner: string; expires_at: string | null };
type Card = {
  ok: boolean;
  status?: 'active' | 'expired' | 'suspended' | 'none';
  name?: string;
  member_no?: string;
  company?: string | null;
  expires_at?: string | null;
  coupons?: CardCoupon[];
};

type RedeemResult =
  | { ok: true; partner: string; value: number; title: string; member: string; at: string; device_token: string | null }
  | { ok: false; error: string; tries_left?: number; until?: string; partner?: string };

// "Remember this device": a 12-hour token tied to one partner, kept on the cashier's phone.
const DEVICE_KEY = 'luxury-partner-device';
type Device = { token: string; partner: string; expires: number };

function readDevice(): Device | null {
  try {
    const d = JSON.parse(localStorage.getItem(DEVICE_KEY) ?? 'null') as Device | null;
    return d && d.expires > Date.now() ? d : null;
  } catch {
    return null;
  }
}
function writeDevice(d: Device | null) {
  try {
    if (d) localStorage.setItem(DEVICE_KEY, JSON.stringify(d));
    else localStorage.removeItem(DEVICE_KEY);
  } catch {
    /* storage blocked: the cashier types the PIN each time */
  }
}

export default function Verify() {
  const { t, lang } = useT();
  const { code = '' } = useParams();
  const queryClient = useQueryClient();
  const [device, setDevice] = useState<Device | null>(readDevice);
  const [selected, setSelected] = useState<CardCoupon | null>(null);
  const [pin, setPin] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needPin, setNeedPin] = useState(false);
  const [success, setSuccess] = useState<Extract<RedeemResult, { ok: true }> | null>(null);

  const card = useQuery({
    queryKey: ['verify', code],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_member_card', { p_code: code });
      if (error) throw error;
      return data as unknown as Card;
    },
  });

  useEffect(() => {
    if (!selected) return;
    setPin('');
    setNeedPin(!device);
    // A phone remembered for another partner can't redeem this coupon (the cashier can forget the device).
    setError(device && device.partner !== selected.partner ? t('scan.err.wrong_partner') : null);
  }, [selected, device, t]);

  const mismatch = !!(selected && device && device.partner !== selected.partner);

  const redeem = async () => {
    if (!selected || mismatch) return;
    if (needPin && !/^\d{4,8}$/.test(pin)) return setError(t('scan.err.pin_required'));
    setBusy(true);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc('redeem_coupon', {
      p_member_code: code,
      p_coupon_id: selected.id,
      p_pin: needPin ? pin : undefined,
      p_device_token: needPin ? undefined : device?.token,
      p_remember: needPin && remember,
    });
    setBusy(false);
    if (rpcError) return setError(t('common.error'));
    const r = data as unknown as RedeemResult;
    if (r.ok) {
      if (r.device_token) {
        const d = { token: r.device_token, partner: r.partner, expires: Date.now() + 12 * 3600_000 };
        writeDevice(d);
        setDevice(d);
      }
      setSelected(null);
      setSuccess(r);
      queryClient.invalidateQueries({ queryKey: ['verify', code] });
      return;
    }
    switch (r.error) {
      case 'wrong_pin':
        return setError(t('scan.err.wrong_pin', { n: r.tries_left ?? 0 }));
      case 'locked':
        return setError(t('scan.err.locked', { time: formatTime(r.until, lang) }));
      case 'pin_required':
        // Remembered device no longer valid (expired, or the partner's PIN changed).
        writeDevice(null);
        setDevice(null);
        setNeedPin(true);
        return setError(t('scan.err.pin_required'));
      case 'wrong_partner':
      case 'already_redeemed':
      case 'coupon_expired':
      case 'coupon_unavailable':
      case 'membership_inactive':
      case 'partner_inactive':
      case 'invalid_member':
        if (r.error !== 'wrong_partner') queryClient.invalidateQueries({ queryKey: ['verify', code] });
        return setError(t(`scan.err.${r.error}`));
      default:
        return setError(t('common.error'));
    }
  };

  const forgetDevice = () => {
    writeDevice(null);
    setDevice(null);
  };

  if (success) {
    return (
      <div className="container page">
        <motion.div className="verify verify--ok" role="status" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
          <span className="verify__icon"><Icon name="check-circle" /></span>
          <h1>{t('scan.success')}</h1>
          <dl>
            <div><dt>{t('scan.successDiscount')}</dt><dd>{formatMoney(success.value)} {t('common.sar')}</dd></div>
            <div><dt>{success.title}</dt><dd>{success.partner}</dd></div>
            <div><dt>{success.member}</dt><dd>{formatTime(success.at, lang)}</dd></div>
          </dl>
          <small><Icon name="info" /> {t('scan.successNote')}</small>
          <button type="button" className="btn btn-primary btn-block" onClick={() => setSuccess(null)}>{t('scan.done')}</button>
        </motion.div>
      </div>
    );
  }

  if (card.isLoading) return <div className="container page auth-center"><Spinner /></div>;
  const c = card.data;
  if (!c?.ok) {
    return (
      <div className="container page">
        <div className="verify verify--invalid">
          <span className="verify__icon"><Icon name="x-circle" /></span>
          <h1>{t('verify.invalid')}</h1>
          <p>{t('verify.invalidLead')}</p>
        </div>
      </div>
    );
  }
  const ok = c.status === 'active';
  const coupons = c.coupons ?? [];
  return (
    <div className="container page">
      <div className={ok ? 'verify verify--ok' : 'verify verify--bad'}>
        <span className="eyebrow">{t('verify.title')}</span>
        <span className="verify__icon"><Icon name={ok ? 'check-circle' : 'alert'} /></span>
        <h1>{t(`verify.${c.status === 'active' ? 'valid' : c.status ?? 'none'}` as 'verify.valid')}</h1>
        <dl>
          <div><dt>{t('reg.name')}</dt><dd>{c.name}</dd></div>
          <div><dt>{t('card.memberNo')}</dt><dd dir="ltr">{c.member_no ?? '—'}</dd></div>
          {c.company && <div><dt>{t('verify.company')}</dt><dd>{c.company}</dd></div>}
          {c.expires_at && <div><dt>{t('card.validThru')}</dt><dd>{formatDate(c.expires_at, lang)}</dd></div>}
        </dl>
        <small>{t('verify.checkedAt', { time: formatTime(new Date().toISOString(), lang) })}</small>
      </div>

      {ok && (
        <section className="surface verify-coupons">
          <h2 className="surface-title"><Icon name="ticket" />{t('scan.coupons')}</h2>
          {coupons.length === 0 ? (
            <EmptyState icon="ticket">{t('scan.noCoupons')}</EmptyState>
          ) : (
            <ul className="tickets tickets--single">
              {coupons.map((cp) => (
                <li key={cp.id} className="ticket ticket--available">
                  <div className="ticket-value">
                    <strong>{formatMoney(cp.value)}</strong>
                    <span>{t('common.sar')}</span>
                  </div>
                  <div className="ticket-body">
                    <strong>{cp.title}</strong>
                    <span className="ticket-line"><Icon name="store" />{cp.partner}</span>
                    <span className="ticket-line">
                      <Icon name="clock" />
                      {cp.expires_at ? `${t('coupons.validUntil')} ${formatDate(cp.expires_at, lang)}` : t('coupons.noExpiry')}
                    </span>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm ticket-action" onClick={() => setSelected(cp)}>
                    {t('scan.redeem')}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {device && (
            <p className="device-note">
              <Icon name="shield" />
              <span>
                {t('scan.rememberedFor')} <strong>{device.partner}</strong> ·{' '}
                <button type="button" className="link-button" onClick={forgetDevice}>{t('scan.forgetDevice')}</button>
              </span>
            </p>
          )}
        </section>
      )}

      <Modal
        open={!!selected}
        title={t('scan.redeemTitle')}
        icon="ticket"
        onClose={() => setSelected(null)}
        closeLabel={t('common.cancel')}
        footer={
          <button type="button" className="btn btn-primary btn-block btn-lg" onClick={redeem} disabled={busy || mismatch}>
            {busy ? <Spinner small /> : <><Icon name="check" />{t('scan.confirm')}</>}
          </button>
        }
      >
        {selected && (
          <div className="ui-form">
            <div className="redeem-coupon">
              <strong>{formatMoney(selected.value)} <small>{t('common.sar')}</small></strong>
              <span>{selected.title} · {selected.partner}</span>
            </div>
            {mismatch ? (
              <button type="button" className="btn btn-ghost btn-block" onClick={forgetDevice}>
                <Icon name="refresh" />
                {t('scan.forgetDevice')}
              </button>
            ) : needPin ? (
              <>
                <TextField
                  label={t('scan.pinLabel')}
                  icon="lock"
                  className="pin-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  dir="ltr"
                  maxLength={8}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={(e) => e.key === 'Enter' && redeem()}
                />
                <label className="ui-switch">
                  <span>{t('scan.remember')}</span>
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  <span className="ui-switch-track" />
                </label>
              </>
            ) : (
              <p className="device-note">
                <Icon name="shield" />
                <span>{t('scan.rememberedFor')} <strong>{device?.partner}</strong></span>
              </p>
            )}
            <AnimatePresence>{error && <Alert tone="error">{error}</Alert>}</AnimatePresence>
          </div>
        )}
      </Modal>
    </div>
  );
}
