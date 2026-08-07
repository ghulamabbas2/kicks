// Checkout details: the shipping address plus the payment-method choice (Stripe / COD).
// Validates against the shared CreateOrderSchema before submitting, so field errors render
// inline exactly as the server would return them (keys like `shippingAddress.city`). On
// success it hands the created order up to the page, which routes to payment or confirmation.
import { useState } from 'react';

import {
  CreateOrderSchema,
  type CreateOrderInput,
  type CreateOrderResult,
  type PaymentMethod,
  type ShippingAddress,
} from '@kicks/shared';

import { Button } from '@/components/ui/button';
import { AuthField } from '@/features/auth/auth-field';
import { fieldErrorsFromZod, type FieldErrorMap } from '@/features/auth/form-errors';
import { ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

import { useCheckout } from './use-checkout';

const EMPTY_ADDRESS: ShippingAddress = {
  fullName: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  phone: '',
};

interface AddressFieldDef {
  name: keyof ShippingAddress;
  label: string;
  autoComplete: string;
  /** Half-width on the two-column rows. */
  half?: boolean;
}

const ADDRESS_FIELDS: AddressFieldDef[] = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name' },
  { name: 'line1', label: 'Address', autoComplete: 'address-line1' },
  { name: 'line2', label: 'Apartment, suite (optional)', autoComplete: 'address-line2' },
  { name: 'city', label: 'City', autoComplete: 'address-level2', half: true },
  { name: 'state', label: 'State / province', autoComplete: 'address-level1', half: true },
  { name: 'postalCode', label: 'Postal code', autoComplete: 'postal-code', half: true },
  { name: 'country', label: 'Country', autoComplete: 'country-name', half: true },
  { name: 'phone', label: 'Phone', autoComplete: 'tel' },
];

const PAYMENT_OPTIONS: { value: PaymentMethod; title: string; blurb: string }[] = [
  { value: 'stripe', title: 'Card', blurb: 'Pay now, securely via Stripe.' },
  { value: 'cod', title: 'Cash on delivery', blurb: 'Pay in cash when it arrives.' },
];

export function CheckoutForm({
  onOrderCreated,
}: {
  onOrderCreated: (result: CreateOrderResult, method: PaymentMethod) => void;
}): React.JSX.Element {
  const { placeOrder } = useCheckout();
  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('stripe');
  const [fieldErrors, setFieldErrors] = useState<FieldErrorMap>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof ShippingAddress, value: string): void {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    setFormError(null);

    // line2 is optional — drop it when blank so it doesn't fail a min-length check.
    const trimmedLine2 = address.line2?.trim();
    const candidate: CreateOrderInput = {
      shippingAddress: { ...address, line2: trimmedLine2 ? trimmedLine2 : undefined },
      paymentMethod,
    };

    const parsed = CreateOrderSchema.safeParse(candidate);
    if (!parsed.success) {
      setFieldErrors(fieldErrorsFromZod(parsed.error));
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const result = await placeOrder(parsed.data);
      onOrderCreated(result, parsed.data.paymentMethod);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fields) setFieldErrors(error.fields);
        setFormError(error.fields ? null : error.message);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-8">
      {formError ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 px-3 py-2 font-mono text-xs text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <fieldset className="grid gap-4">
        <legend className="mb-2 font-mono text-[11px] tracking-widest text-concrete uppercase">
          01 · Shipping
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {ADDRESS_FIELDS.map((field) => (
            <div key={field.name} className={cn(!field.half && 'sm:col-span-2')}>
              <AuthField
                id={`shippingAddress.${field.name}`}
                label={field.label}
                autoComplete={field.autoComplete}
                value={address[field.name] ?? ''}
                onChange={(e) => update(field.name, e.target.value)}
                error={fieldErrors[`shippingAddress.${field.name}`]}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className="mb-2 font-mono text-[11px] tracking-widest text-concrete uppercase">
          02 · Payment
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {PAYMENT_OPTIONS.map((option) => {
            const selected = paymentMethod === option.value;
            return (
              <button
                type="button"
                key={option.value}
                onClick={() => setPaymentMethod(option.value)}
                aria-pressed={selected}
                className={cn(
                  'flex flex-col items-start gap-1 border p-4 text-left transition-colors',
                  selected
                    ? 'border-orange bg-orange/5 ring-1 ring-orange/30'
                    : 'border-ink/20 hover:border-ink/40',
                )}
              >
                <span className="font-mono text-[11px] tracking-widest text-ink uppercase">
                  {option.title}
                </span>
                <span className="text-xs text-concrete">{option.blurb}</span>
              </button>
            );
          })}
        </div>
        {fieldErrors.paymentMethod ? (
          <p className="font-mono text-xs text-destructive">{fieldErrors.paymentMethod}</p>
        ) : null}
      </fieldset>

      <Button
        type="submit"
        size="lg"
        disabled={submitting}
        className="h-11 rounded-none bg-ink font-mono text-sm tracking-widest text-paper uppercase hover:bg-orange"
      >
        {submitting
          ? 'Placing order…'
          : paymentMethod === 'stripe'
            ? 'Continue to payment'
            : 'Place order'}
      </Button>
    </form>
  );
}
