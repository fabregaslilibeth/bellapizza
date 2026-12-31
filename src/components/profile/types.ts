export interface PaymentMethod {
  id: string;
  type: "card" | "paypal";
  last4?: string;
  brand?: string;
  email?: string;
  isDefault: boolean;
}

export interface DeliveryAddress {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  zipCode: string;
  phone: string;
  isDefault: boolean;
}

export interface Details {
  firstName: string;
  lastName: string;
  phone: string;
  birthday: { day: string; month: string; year: string };
}

export interface Preferences {
  emailUpdates: boolean;
  smsUpdates: boolean;
  htmlEmail: boolean;
  /** Key kept from the original data so saved choices still load. */
  pizzaHutNews: boolean;
}

export interface Profile {
  email: string;
  details: Details;
  preferences: Preferences;
  paymentMethods: PaymentMethod[];
  deliveryAddresses: DeliveryAddress[];
}
