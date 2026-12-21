// "My coupons" tab: the discount coupons the club added to the member's account (from Dasman's dashboard).
// The cashier redeems them from the member's QR page (/v/:code), so this page only lists them.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { supabase } from '../../../lib/supabase';
import { useT } from '../../i18n';
import { useAuth } from '../../auth/AuthProvider';
import { Icon } from '../../components/Icon';
import { Tabs } from '../../components/Tabs';
import { EmptyState, ErrorState, Skeleton } from '../../components/States';
import { formatDate, formatMoney } from '../../lib/format';

export type MyCoupon = {
  id: string;
  code: string;
  title: string;
  value: number;
  partner: string;
  image_url: string | null;
  expires_at: string | null;
  assigned_at: string | null;
  redeemed_at: string | null;
  state: 'available' | 'used' | 'expired';
};

type Tab = MyCoupon['state'];

export function useMyCoupons() {
  return useQuery({
    queryKey: ['my-coupons'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('my_coupons');
      if (error) throw error;
      return (data ?? []) as unknown as MyCoupon[];
    },
  });
}

export default function Coupons() {
  const { t, lang } = useT();
  const { account } = useAuth();
  const [tab, setTab] = useState<Tab>('available');
  const coupons = useMyCoupons();

  const all = coupons.data ?? [];
  const list = all.filter((c) => c.state === tab);
  const count = (s: Tab) => all.filter((c) => c.state === s).length;
  const empty: Record<Tab, { title?: string; text: string }> = {
    available: { title: t('coupons.emptyAvailableTitle'), text: t('coupons.emptyAvailable') },
    used: { text: t('coupons.emptyUsed') },
    expired: { text: t('coupons.emptyExpired') },
  };

  return (
    <div className="container page">
      <section className="surface coupons" aria-labelledby="couponsTitle">
        <div className="surface-head">
          <h2 id="couponsTitle">
            <Icon name="ticket" />
            {t('coupons.title')}
          </h2>
          <Tabs
            label={t('coupons.title')}
            value={tab}
            onChange={setTab}
            tabs={(['available', 'used', 'expired'] as Tab[]).map((s) => ({ value: s, label: t(`coupons.${s}`), count: coupons.isLoading ? undefined : count(s) }))}
          />
        </div>
        <p className="muted">{account?.status === 'active' ? t('coupons.lead') : t('coupons.inactive')}</p>

        {coupons.isLoading ? (
          <Skeleton rows={2} height={104} />
        ) : coupons.isError ? (
          <ErrorState message={t('common.error')} onRetry={() => coupons.refetch()} retryLabel={t('common.retry')} />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              {list.length === 0 ? (
                <EmptyState icon={tab === 'available' ? 'gift' : 'ticket'} title={empty[tab].title}>
                  {empty[tab].text}
                </EmptyState>
              ) : (
                <ul className="tickets">
                  {list.map((c, i) => (
                    <motion.li
                      key={c.id}
                      className={`ticket ticket--${c.state}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <div className="ticket-value">
                        <strong>{formatMoney(c.value)}</strong>
                        <span>{t('common.sar')}</span>
                      </div>
                      {c.image_url && <img className="ticket-thumb" src={c.image_url} alt="" loading="lazy" />}
                      <div className="ticket-body">
                        <strong>{c.title}</strong>
                        <span className="ticket-line">
                          <Icon name="store" />
                          {c.partner}
                        </span>
                        <span className="ticket-line">
                          <Icon name="clock" />
                          {c.state === 'used'
                            ? `${t('coupons.usedOn')} ${formatDate(c.redeemed_at, lang)}`
                            : c.state === 'expired'
                              ? `${t('coupons.expiredOn')} ${formatDate(c.expires_at, lang)}`
                              : c.expires_at
                                ? `${t('coupons.validUntil')} ${formatDate(c.expires_at, lang)}`
                                : t('coupons.noExpiry')}
                        </span>
                      </div>
                      <span className="ticket-code mono" dir="ltr">{c.code}</span>
                      {c.state !== 'available' && <span className="ticket-stamp">{t(`coupons.${c.state}`)}</span>}
                    </motion.li>
                  ))}
                </ul>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </section>

      <section className="dash-how coupons-how">
        <h2>{t('coupons.howTitle')}</h2>
        <ol>
          <li><span>1</span>{t('coupons.how1')}</li>
          <li><span>2</span>{t('coupons.how2')}</li>
          <li><span>3</span>{t('coupons.how3')}</li>
        </ol>
      </section>
    </div>
  );
}
