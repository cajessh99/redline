// The side each test-set contract is read for, worded as the contract names that side, and the
// opposite side for T5. The reader is whoever is handed the contract to sign, as in PRD section 1.
// A "party" or "otherParty" filled in in manifest.json is used instead of these.
export const TEST_SET_PARTIES: Record<string, { party: string; otherParty: string }> = {
  "01-client-services-agreement": { party: "Provider", otherParty: "Client" },
  "02-consulting-and-advisory-agreement": { party: "Consultant", otherParty: "Client" },
  "03-professional-services-project-agreement": { party: "Provider", otherParty: "Client" },
  "04-saas-software-client-order-form": { party: "Customer", otherParty: "Provider" },
  "05-vendor-purchase-agreement": { party: "Seller", otherParty: "Buyer" },
  "06-supplier-master-agreement": { party: "Supplier", otherParty: "Customer" },
  "07-independent-contractor-agreement": { party: "Contractor", otherParty: "Company" },
  "08-employment-offer-letter": { party: "Candidate", otherParty: "Employer" },
  "09-employment-agreement": { party: "Employee", otherParty: "Employer" },
  "10-confidentiality-inventions-and-ip-assignment-agreement": { party: "Creator (the worker or contractor, also called Recipient)", otherParty: "Company" },
  "11-restrictive-covenant-non-solicitation-addendum": { party: "Individual", otherParty: "Company" },
  "12-residential-lease-agreement": { party: "Tenant", otherParty: "Landlord" },
  "13-commercial-lease-agreement": { party: "Tenant", otherParty: "Landlord" },
  "14-equipment-lease-agreement": { party: "Lessee", otherParty: "Lessor" },
  "15-membership-agreement": { party: "Member", otherParty: "Organization" },
  "16-consumer-subscription-agreement": { party: "Customer", otherParty: "Merchant" },
  "17-auto-renewing-membership-gym-agreement": { party: "Member", otherParty: "Facility (also called Merchant)" },
  "18-website-app-terms-of-service": { party: "you (the user)", otherParty: "Company" },
  "19-saas-terms-of-service": { party: "Customer", otherParty: "Provider" },
  "20-marketplace-platform-terms": { party: "User", otherParty: "Operator" },
};
