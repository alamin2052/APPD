'use client';

import { useState } from 'react';
import {
  Accordion,
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  DataTable,
  Dialog,
  EmptyState,
  ErrorState,
  FilterChips,
  Input,
  Meter,
  OTPInput,
  Pagination,
  PermissionDenied,
  PhoneInput,
  Price,
  ProductArt,
  RadioCard,
  Section,
  Select,
 Skeleton,
  Stat,
  StatusTag,
  Steps,
  StockTag,
  Tabs,
  Tag,
  Textarea,
  ToastProvider,
  useToast,
  type Locale,
} from '@novacart/ui';

const ORDERS = [
  { id: 'NC-7F2K9Q', customer: 'Rahim Uddin', total: 2450, status: 'PLACED' as const },
  { id: 'NC-3M8P1Z', customer: 'Ayesha Siddiqua', total: 8900, status: 'SHIPPED' as const },
  { id: 'NC-9T4B6L', customer: 'Tanvir Hasan', total: 1200, status: 'CANCELLED' as const },
];

function GalleryBody() {
  const [locale, setLocale] = useState<Locale>('en');
  const [chips, setChips] = useState<string[]>(['mugs']);
  const [tab, setTab] = useState('items');
  const [page, setPage] = useState(2);
  const [otp, setOtp] = useState('');
  const [phone, setPhone] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [step, setStep] = useState(2);
  const { toast } = useToast();

  const bn = locale === 'bn';

  return (
    <div lang={locale} className="container-page" style={{ paddingBlock: 32 }}>
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 8,
        }}
      >
        <div>
          <p className="muted" style={{ fontSize: '0.8rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Design system · dev only
          </p>
          <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.8rem)' }}>{bn ? 'কম্পোনেন্ট গ্যালারি' : 'Component gallery'}</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            {bn
              ? 'প্রতিটি কম্পোনেন্ট ও অবস্থা, দুই ভাষায়।'
              : 'Every component and state, in both locales. Not part of the production build.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant={locale === 'en' ? 'primary' : 'ghost'} size="small" onClick={() => setLocale('en')}>
            EN
          </Button>
          <Button variant={bn ? 'primary' : 'ghost'} size="small" onClick={() => setLocale('bn')}>
            বাংলা
          </Button>
        </div>
      </header>

      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Dev' }, { label: 'UI gallery' }]} />

      <Section title="Buttons" description="Primary, secondary, ghost, danger, sizes, loading and disabled.">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <Button variant="primary">{bn ? 'কার্টে যোগ করুন' : 'Add to cart'}</Button>
          <Button>{bn ? 'বিস্তারিত' : 'View details'}</Button>
          <Button variant="ghost">{bn ? 'বাতিল' : 'Cancel'}</Button>
          <Button variant="danger">{bn ? 'মুছুন' : 'Delete'}</Button>
          <Button variant="primary" size="small">
            {bn ? 'ছোট' : 'Small'}
          </Button>
          <Button variant="primary" loading>
            {bn ? 'অপেক্ষা করুন' : 'Saving'}
          </Button>
          <Button disabled>{bn ? 'নিষ্ক্রিয়' : 'Disabled'}</Button>
          <Button variant="ghost" iconOnly aria-label="Wishlist">
            ♡
          </Button>
        </div>
      </Section>

      <Section title="Tags, badges and status" description="Tone is defined per state machine; the label always carries the meaning.">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <Tag>{bn ? 'নতুন' : 'New'}</Tag>
          <Tag tone="success">{bn ? 'স্টকে আছে' : 'In stock'}</Tag>
          <Tag tone="attention">−20%</Tag>
          <Tag tone="neutral">{bn ? 'সীমিত' : 'Limited'}</Tag>
          <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <Badge count={3} label="3 items in cart" />
            <Badge count={128} label="128 unread" />
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          <StatusTag machine="order" status="PLACED" locale={locale} />
          <StatusTag machine="order" status="SHIPPED" locale={locale} />
          <StatusTag machine="order" status="DELIVERED" locale={locale} />
          <StatusTag machine="order" status="AWAITING_PAYMENT" locale={locale} />
          <StatusTag machine="order" status="CANCELLED" locale={locale} />
          <StatusTag machine="paymentAttempt" status="REQUIRES_RECONCILIATION" locale={locale} />
          <StatusTag machine="refund" status="MANUAL_PAID" locale={locale} />
          <StockTag level="LOW_STOCK" locale={locale} />
          <StockTag level="OUT_OF_STOCK" locale={locale} />
        </div>
      </Section>

      <Section title="Cards" description="Glass card, flat card and interactive product card.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
          <Card>
            <h3 style={{ fontSize: '1.1rem' }}>{bn ? 'গ্লাস কার্ড' : 'Glass card'}</h3>
            <p className="muted" style={{ marginTop: 6, fontSize: '0.9rem' }}>
              {bn ? 'ডিফল্ট সারফেস, ১৮ পিক্সেল রেডিয়াস।' : 'Default surface with the approved 18px radius.'}
            </p>
          </Card>
          <Card variant="flat">
            <h3 style={{ fontSize: '1.1rem' }}>{bn ? 'ফ্ল্যাট কার্ড' : 'Flat card'}</h3>
            <p className="muted" style={{ marginTop: 6, fontSize: '0.9rem' }}>
              {bn ? 'মেনু ও ড্রয়ারের জন্য।' : 'For menus, select panels and drawers.'}
            </p>
          </Card>
          <Card interactive>
            <ProductArt kind="tote" label={bn ? 'ক্যানভাস টোট ব্যাগ' : 'Canvas tote bag'} />
            <h3 style={{ fontSize: '1.05rem', marginTop: 12 }}>{bn ? 'ক্যানভাস টোট' : 'Canvas tote'}</h3>
            <Price amount={1250} compareAt={1600} locale={locale} />
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <Button variant="primary" size="small" onClick={() => toast(bn ? 'কার্টে যোগ হয়েছে' : 'Added to cart')}>
                {bn ? 'কার্টে যোগ' : 'Quick add'}
              </Button>
            </div>
          </Card>
        </div>
      </Section>

      <Section title="Fields" description="Labels, hints, errors and the +880 phone and OTP patterns.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
          <Input label={bn ? 'পুরো নাম' : 'Full name'} placeholder="Rahim Uddin" name="name" />
          <Input
            label={bn ? 'ইমেইল' : 'Email'}
            placeholder="you@example.com"
            name="email"
            hint={bn ? 'অর্ডার আপডেট এখানে পাঠানো হবে।' : 'Order updates are sent here.'}
          />
          <Input
            label={bn ? 'ডাক কোড' : 'Postcode'}
            name="postcode"
            defaultValue="12"
            error={bn ? '৪ ডিজিটের কোড দিন।' : 'Enter a 4-digit postcode.'}
          />
          <Select
            label={bn ? 'জেলা' : 'District'}
            name="district"
            placeholder={bn ? 'নির্বাচন করুন' : 'Select a district'}
            options={[
              { value: 'dhaka', label: bn ? 'ঢাকা' : 'Dhaka' },
              { value: 'chattogram', label: bn ? 'চট্টগ্রাম' : 'Chattogram' },
            ]}
          />
          <PhoneInput label={bn ? 'মোবাইল নম্বর' : 'Mobile number'} value={phone} onChange={setPhone} hint="01XXXXXXXXX" />
          <div>
            <OTPInput label={bn ? 'যাচাই কোড' : 'Verification code'} value={otp} onChange={setOtp} />
            <p className="muted" style={{ fontSize: '0.8rem', marginTop: 8 }}>
              {bn ? 'এসএমএসে পাঠানো ৬ ডিজিটের কোড।' : 'The 6-digit code sent by SMS.'}
            </p>
          </div>
          <Textarea label={bn ? 'ডেলিভারি নির্দেশনা' : 'Delivery instructions'} name="notes" />
          <div style={{ display: 'grid', gap: 10 }}>
            <Checkbox label={bn ? 'শর্তাবলিতে সম্মত' : 'I accept the terms'} name="terms" />
            <RadioCard name="payment" value="cod" label={bn ? 'ক্যাশ অন ডেলিভারি' : 'Cash on delivery'} description={bn ? 'ডেলিভারির সময় পরিশোধ' : 'Pay when the parcel arrives'} defaultChecked />
            <RadioCard name="payment" value="online" label={bn ? 'অনলাইন পেমেন্ট' : 'Pay online'} description={bn ? 'কার্ড বা মোবাইল ব্যাংকিং' : 'Card or mobile banking'} />
          </div>
        </div>
        <div style={{ marginTop: 18 }}>
          <FilterChips
            label={bn ? 'ফিল্টার' : 'Filters'}
            selected={chips}
            onToggle={(value) => setChips((current) => (current.includes(value) ? current.filter((c) => c !== value) : [...current, value]))}
            options={[
              { value: 'mugs', label: bn ? 'মগ' : 'Mugs', count: 12 },
              { value: 'totes', label: bn ? 'ব্যাগ' : 'Totes', count: 8 },
              { value: 'candles', label: bn ? 'মোমবাতি' : 'Candles', count: 4 },
              { value: 'sale', label: bn ? 'ছাড়' : 'On sale', count: 6 },
            ]}
          />
        </div>
      </Section>

      <Section title="Tabs, steps and meters" description="Real tab semantics, labelled step bars and progress meters.">
        <Tabs
          label={bn ? 'অর্ডার বিভাগ' : 'Order sections'}
          value={tab}
          onChange={setTab}
          items={[
            { id: 'items', label: bn ? 'পণ্য' : 'Items', content: <p className="muted">3 items · ৳2,450</p> },
            { id: 'payments', label: bn ? 'পেমেন্ট' : 'Payments', content: <p className="muted">COD · ৳2,450 due</p> },
            { id: 'history', label: bn ? 'ইতিহাস' : 'History', content: <p className="muted">Placed 4 Dec 2026, 7:10 pm</p> },
          ]}
        />
        <div style={{ marginTop: 20 }}>
          <Steps steps={[bn ? 'যোগাযোগ' : 'Contact', bn ? 'ঠিকানা' : 'Address', bn ? 'শিপিং' : 'Shipping', bn ? 'পেমেন্ট' : 'Payment', bn ? 'নিশ্চিত' : 'Confirm']} current={step} />
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <Button size="small" onClick={() => setStep(Math.max(0, step - 1))}>
              Back
            </Button>
            <Button size="small" variant="primary" onClick={() => setStep(Math.min(4, step + 1))}>
              Next
            </Button>
          </div>
        </div>
        <div style={{ marginTop: 20, display: 'grid', gap: 8 }}>
          <span className="muted" style={{ fontSize: '0.85rem' }}>
            {bn ? 'ফ্রি ডেলিভারির জন্য ৳৩,০০০' : '৳3,000 for free delivery'}
          </span>
          <Meter value={1800} max={3000} label={bn ? 'ফ্রি ডেলিভারি অগ্রগতি' : 'Free delivery progress'} />
        </div>
      </Section>

      <Section title="Table" description="Sticky head, numeric alignment, sorting and an empty state.">
        <DataTable
          caption={bn ? 'সর্বশেষ অর্ডার' : 'Latest orders'}
          columns={[
            { key: 'id', header: bn ? 'অর্ডার' : 'Order', render: (row) => <code>{row.id}</code> },
            { key: 'customer', header: bn ? 'ক্রেতা' : 'Customer', render: (row) => row.customer },
            { key: 'status', header: bn ? 'অবস্থা' : 'Status', render: (row) => <StatusTag machine="order" status={row.status} locale={locale} /> },
            { key: 'total', header: bn ? 'মোট' : 'Total', align: 'right', render: (row) => <Price amount={row.total} locale={locale} /> },
          ]}
          rows={ORDERS}
          rowKey={(row) => row.id}
        />
        <div style={{ marginTop: 16 }}>
          <Pagination page={page} pageCount={6} total={58} pageSize={10} onPageChange={setPage} />
        </div>
      </Section>

      <Section title="Feedback states" description="Alerts, empty, error with retry and permission denied.">
        <div style={{ display: 'grid', gap: 14 }}>
          <Alert tone="success" title="Order placed">
            {bn ? 'আপনার অর্ডার নিশ্চিত হয়েছে।' : 'Your order is confirmed. We will call before delivery.'}
          </Alert>
          <Alert tone="warning" title="Low stock">
            {bn ? 'শুধু ৪টি বাকি আছে।' : 'Only 4 left in this variant.'}
          </Alert>
          <Alert tone="error" title="Payment failed">
            {bn ? 'আপনার কার্ড চার্জ হয়নি।' : 'Your card was not charged. You can try again.'}
          </Alert>
          <EmptyState title={bn ? 'কার্ট খালি' : 'Your cart is empty'} description={bn ? 'পছন্দের পণ্য যোগ করে শুরু করুন।' : 'Add something you like to get started.'} action={<Button variant="primary">{bn ? 'কিনুন' : 'Browse products'}</Button>} />
          <ErrorState title={bn ? 'লোড করা যায়নি' : 'Could not load orders'} description={bn ? 'সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' : 'Check your connection and try again.'} onRetry={() => toast(bn ? 'আবার চেষ্টা হচ্ছে…' : 'Retrying…')} />
          <PermissionDenied description={bn ? 'রিফান্ডের জন্য অনুমতি নেই।' : 'Refunding needs a permission your role does not have.'} />
        </div>
      </Section>

      <Section title="Skeletons and stats">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 18 }}>
          <Card>
            <Stat label={bn ? 'আয় (৩০ দিন)' : 'Revenue (30 days)'} value="৳4,82,500" note={bn ? 'গত মাসের তুলনায় +১২%' : '+12% vs last month'} locale={locale} />
          </Card>
          <Card>
            <Stat label={bn ? 'অর্ডার' : 'Orders'} value={1284} note={bn ? '৭টি প্যাক করতে হবে' : '7 to pack'} locale={locale} />
          </Card>
          <Card>
            <div style={{ display: 'grid', gap: 10 }}>
              <Skeleton height={14} width="60%" />
              <Skeleton height={28} width="40%" />
              <Skeleton height={12} width="80%" />
            </div>
          </Card>
        </div>
      </Section>

      <Section title="Accordion" description="Native details, styled to the approved look.">
        <Accordion
          items={[
            { question: bn ? 'ডেলিভারিতে কত সময় লাগে?' : 'How long does delivery take?', answer: <p>{bn ? 'ঢাকার ভিতরে ১–২ দিন, বাইরে ৩–৫ দিন।' : '1–2 days inside Dhaka, 3–5 days elsewhere.'}</p> },
            { question: bn ? 'ফেরত দেওয়া যাবে?' : 'Can I return an item?', answer: <p>{bn ? 'ডেলিভারির ৭ দিনের মধ্যে ফেরতের অনুরোধ করা যাবে।' : 'Request a return within 7 days of delivery.'}</p> },
          ]}
        />
      </Section>

      <Section title="Dialog and drawer" description="Native dialog: focus trap, Esc and background inertness included.">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            {bn ? 'ডায়ালগ খুলুন' : 'Open dialog'}
          </Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            {bn ? 'নিশ্চিতকরণ' : 'Destructive confirm'}
          </Button>
          <Button onClick={() => toast(bn ? 'ত্রুটি: সংযোগ বিচ্ছিন্ন' : 'Connection lost. Your changes are kept.', { tone: 'error' })}>
            {bn ? 'ত্রুটির টোস্ট' : 'Error toast'}
          </Button>
        </div>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title={bn ? 'নম্বর যাচাই করুন' : 'Verify your number'}
          description={bn ? 'উইশলিস্ট সেভ করতে নম্বর যাচাই করুন।' : 'Verify your phone to save this wishlist.'}
          footer={
            <>
              <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                {bn ? 'বাতিল' : 'Cancel'}
              </Button>
              <Button variant="primary" onClick={() => setDialogOpen(false)}>
                {bn ? 'কোড পাঠান' : 'Send code'}
              </Button>
            </>
          }
        >
          <PhoneInput label={bn ? 'মোবাইল নম্বর' : 'Mobile number'} value={phone} onChange={setPhone} />
        </Dialog>
        <ConfirmDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            toast(bn ? 'মুছে ফেলা হয়েছে' : 'Product deleted');
          }}
          title={bn ? 'পণ্যটি মুছবেন?' : 'Delete this product?'}
          description={bn ? 'এটি ফিরিয়ে আনা যাবে না।' : 'This cannot be undone. Existing orders are not affected.'}
          confirmLabel={bn ? 'মুছুন' : 'Delete'}
          destructive
        />
      </Section>

      <Section title="Type and colour" description="Sora for display, Manrope for body; Bangla falls back to Hind Siliguri.">
        <div style={{ display: 'grid', gap: 12 }}>
          <h1 style={{ fontSize: 'var(--text-h1)' }}>{bn ? 'বাংলাদেশের জন্য তৈরি' : 'Made for Bangladesh'}</h1>
          <h2 style={{ fontSize: 'var(--text-h2)' }}>{bn ? 'সহজ, দ্রুত, নির্ভরযোগ্য' : 'Simple, fast, dependable'}</h2>
          <p className="muted">
            {bn
              ? 'দাম টাকায়, ডেলিভারি সারা দেশে, আর প্রতিটি অর্ডার ট্র্যাক করা যায়।'
              : 'Prices in taka, delivery nationwide, and every order trackable.'}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['primary', 'accent', 'highlight', 'success', 'warning', 'error'].map((name) => (
              <span
                key={name}
                title={name}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 'var(--radius-button)',
                  background: `var(--color-${name})`,
                  border: '1px solid var(--color-border)',
                }}
              />
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}

export function Gallery() {
  return (
    <ToastProvider>
      <GalleryBody />
    </ToastProvider>
  );
}
