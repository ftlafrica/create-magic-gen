import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Timestamps are Unix milliseconds. Flexible JSON is limited to blueprint-defined
// structures such as credential data, template layouts, and entitlement values.
export default defineSchema({
  users: defineTable({
    full_name: v.optional(v.string()),
    created_at: v.optional(v.number()),
    updated_at: v.optional(v.number()),
  }),

  user_profiles: defineTable({
    auth_user_id: v.id("users"),
    full_name: v.optional(v.string()),
    email_display: v.optional(v.string()),
    phone: v.optional(v.string()),
    country_code: v.optional(v.string()),
    personal_locale: v.optional(v.string()),
    timezone: v.optional(v.string()),
    profile_image_key: v.optional(v.string()),
    account_status: v.string(),
    email_verified_at: v.optional(v.number()),
    last_seen_at: v.optional(v.number()),
    created_at: v.number(),
    updated_at: v.number(),
  }).index("by_auth_user", ["auth_user_id"]),

  organizations: defineTable({
    legal_name: v.string(),
    display_name: v.string(),
    organization_type: v.string(),
    country_code: v.optional(v.string()),
    website: v.optional(v.string()),
    contact_email: v.optional(v.string()),
    description: v.optional(v.string()),
    logo_asset_id: v.optional(v.id("credential_assets")),
    verification_status: v.string(),
    verification_level: v.optional(v.string()),
    verified_at: v.optional(v.number()),
    verified_by: v.optional(v.id("users")),
    created_at: v.number(),
    updated_at: v.number(),
  }).index("by_verification_status", ["verification_status"]),

  workspaces: defineTable({
    organization_id: v.optional(v.id("organizations")),
    owner_user_id: v.id("users"),
    workspace_name: v.string(),
    workspace_slug: v.string(),
    workspace_type: v.string(),
    default_locale: v.string(),
    default_timezone: v.string(),
    workspace_status: v.string(),
    plan_id: v.optional(v.id("plan_catalog")),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_slug", ["workspace_slug"])
    .index("by_owner", ["owner_user_id"])
    .index("by_organization", ["organization_id"]),

  workspace_memberships: defineTable({
    workspace_id: v.id("workspaces"),
    user_id: v.id("users"),
    membership_status: v.string(),
    joined_at: v.optional(v.number()),
    invited_by: v.optional(v.id("users")),
    last_active_at: v.optional(v.number()),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_workspace", ["workspace_id"])
    .index("by_user", ["user_id"])
    .index("by_workspace_user", ["workspace_id", "user_id"]),

  workspace_invitations: defineTable({
    workspace_id: v.id("workspaces"),
    invited_email: v.string(),
    role_id: v.optional(v.id("roles")),
    invitation_token_hash: v.string(),
    invitation_status: v.string(),
    invited_by: v.id("users"),
    expires_at: v.number(),
    accepted_by: v.optional(v.id("users")),
    accepted_at: v.optional(v.number()),
    created_at: v.number(),
  })
    .index("by_token_hash", ["invitation_token_hash"])
    .index("by_workspace_status", ["workspace_id", "invitation_status"]),

  roles: defineTable({
    workspace_id: v.optional(v.id("workspaces")),
    role_key: v.string(),
    role_name: v.string(),
    description: v.optional(v.string()),
    role_scope: v.string(),
    is_system_role: v.boolean(),
    is_custom: v.boolean(),
    created_at: v.number(),
    updated_at: v.number(),
  }).index("by_workspace_key", ["workspace_id", "role_key"]),

  permissions: defineTable({
    permission_key: v.string(),
    description: v.optional(v.string()),
    resource_type: v.string(),
    action: v.string(),
    scope: v.string(),
    created_at: v.number(),
  }).index("by_permission_key", ["permission_key"]),

  role_permissions: defineTable({
    role_id: v.id("roles"),
    permission_id: v.id("permissions"),
    created_at: v.number(),
  })
    .index("by_role", ["role_id"])
    .index("by_role_permission", ["role_id", "permission_id"]),

  membership_role_assignments: defineTable({
    workspace_id: v.id("workspaces"),
    membership_id: v.id("workspace_memberships"),
    role_id: v.id("roles"),
    assigned_by: v.id("users"),
    assigned_at: v.number(),
    revoked_at: v.optional(v.number()),
  })
    .index("by_membership", ["membership_id"])
    .index("by_workspace", ["workspace_id"]),

  platform_admin_roles: defineTable({
    user_id: v.id("users"),
    role_id: v.id("roles"),
    assigned_by: v.id("users"),
    assigned_at: v.number(),
    expires_at: v.optional(v.number()),
    status: v.string(),
  }).index("by_user_status", ["user_id", "status"]),

  plan_catalog: defineTable({
    plan_key: v.string(),
    plan_name: v.string(),
    plan_description: v.optional(v.string()),
    audience: v.string(),
    billing_interval: v.string(),
    base_price: v.number(),
    currency_code: v.string(),
    plan_status: v.string(),
    display_order: v.number(),
    created_at: v.number(),
    updated_at: v.number(),
  }).index("by_plan_key", ["plan_key"]),

  plan_entitlements: defineTable({
    plan_id: v.id("plan_catalog"),
    entitlement_key: v.string(),
    entitlement_type: v.string(),
    entitlement_value: v.any(),
    unit: v.optional(v.string()),
    enforcement_mode: v.string(),
    created_at: v.number(),
    updated_at: v.number(),
  }).index("by_plan_entitlement", ["plan_id", "entitlement_key"]),

  subscriptions: defineTable({
    workspace_id: v.id("workspaces"),
    plan_id: v.id("plan_catalog"),
    billing_provider: v.optional(v.string()),
    provider_customer_id: v.optional(v.string()),
    provider_subscription_id: v.optional(v.string()),
    subscription_status: v.string(),
    billing_currency: v.string(),
    billing_interval: v.string(),
    started_at: v.optional(v.number()),
    current_period_start: v.optional(v.number()),
    current_period_end: v.optional(v.number()),
    cancelled_at: v.optional(v.number()),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_workspace", ["workspace_id"])
    .index("by_provider_subscription", ["provider_subscription_id"]),

  usage_events: defineTable({
    workspace_id: v.id("workspaces"),
    user_id: v.optional(v.id("users")),
    feature_key: v.string(),
    usage_type: v.string(),
    quantity: v.number(),
    unit: v.string(),
    event_reference: v.optional(v.string()),
    occurred_at: v.number(),
    metadata: v.optional(v.any()),
  })
    .index("by_workspace_time", ["workspace_id", "occurred_at"])
    .index("by_feature", ["workspace_id", "feature_key"]),

  usage_counters: defineTable({
    workspace_id: v.id("workspaces"),
    entitlement_key: v.string(),
    period_start: v.number(),
    period_end: v.number(),
    used_quantity: v.number(),
    reserved_quantity: v.number(),
    last_updated_at: v.number(),
  }).index("by_workspace_entitlement_period", ["workspace_id", "entitlement_key", "period_start"]),

  issuer_profiles: defineTable({
    workspace_id: v.id("workspaces"),
    organization_id: v.optional(v.id("organizations")),
    issuer_name: v.string(),
    issuer_description: v.optional(v.string()),
    issuer_website: v.optional(v.string()),
    issuer_contact: v.optional(v.string()),
    issuer_logo_asset_id: v.optional(v.id("credential_assets")),
    issuer_identifier: v.string(),
    issuer_status: v.string(),
    verification_status: v.string(),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_workspace", ["workspace_id"])
    .index("by_issuer_identifier", ["issuer_identifier"]),

  issuer_verification_records: defineTable({
    issuer_profile_id: v.id("issuer_profiles"),
    verification_type: v.string(),
    evidence_asset_ids: v.array(v.id("credential_assets")),
    review_status: v.string(),
    reviewed_by: v.optional(v.id("users")),
    review_notes: v.optional(v.string()),
    reviewed_at: v.optional(v.number()),
    created_at: v.number(),
  }).index("by_issuer", ["issuer_profile_id"]),

  recipients: defineTable({
    workspace_id: v.id("workspaces"),
    user_profile_id: v.optional(v.id("user_profiles")),
    full_name: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    country_code: v.optional(v.string()),
    preferred_locale: v.optional(v.string()),
    external_reference: v.optional(v.string()),
    recipient_status: v.string(),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_email", ["workspace_id", "email"]),

  recipient_identifiers: defineTable({
    recipient_id: v.id("recipients"),
    identifier_type: v.string(),
    identifier_value_encrypted: v.optional(v.string()),
    identifier_hash: v.optional(v.string()),
    verification_status: v.string(),
    created_at: v.number(),
  }).index("by_recipient", ["recipient_id"]),

  credential_types: defineTable({
    workspace_id: v.id("workspaces"),
    name: v.string(),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    schema_definition: v.any(),
    required_fields: v.array(v.string()),
    optional_fields: v.array(v.string()),
    default_template_id: v.optional(v.id("credential_templates")),
    default_validity_period: v.optional(v.any()),
    approval_required: v.boolean(),
    status: v.string(),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_status", ["workspace_id", "status"]),

  credentials: defineTable({
    workspace_id: v.id("workspaces"),
    issuer_profile_id: v.id("issuer_profiles"),
    credential_type_id: v.id("credential_types"),
    recipient_id: v.id("recipients"),
    credential_identifier: v.string(),
    verification_id: v.string(),
    title: v.string(),
    description: v.optional(v.string()),
    primary_language: v.string(),
    status: v.string(),
    valid_from: v.optional(v.number()),
    valid_until: v.optional(v.number()),
    latest_issuance_id: v.optional(v.id("credential_issuances")),
    supersedes_credential_id: v.optional(v.id("credentials")),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_status", ["workspace_id", "status"])
    .index("by_recipient", ["recipient_id"])
    .index("by_credential_identifier", ["credential_identifier"])
    .index("by_verification_id", ["verification_id"]),

  credential_versions: defineTable({
    credential_id: v.id("credentials"),
    version_number: v.number(),
    credential_data: v.any(),
    schema_version: v.string(),
    change_summary: v.optional(v.string()),
    created_by: v.id("users"),
    created_at: v.number(),
  }).index("by_credential_version", ["credential_id", "version_number"]),

  credential_issuances: defineTable({
    credential_id: v.id("credentials"),
    issuance_batch_id: v.optional(v.string()),
    issuance_number: v.number(),
    issued_snapshot: v.any(),
    credential_format: v.string(),
    proof_reference: v.optional(v.string()),
    key_reference: v.optional(v.string()),
    template_version_id: v.optional(v.id("template_versions")),
    issued_by: v.id("users"),
    issued_at: v.number(),
    issuance_status: v.string(),
    idempotency_key: v.optional(v.string()),
  })
    .index("by_credential", ["credential_id"])
    .index("by_idempotency_key", ["idempotency_key"]),

  credential_status_events: defineTable({
    credential_id: v.id("credentials"),
    previous_status: v.optional(v.string()),
    new_status: v.string(),
    reason_code: v.optional(v.string()),
    reason_description: v.optional(v.string()),
    actor_id: v.optional(v.id("users")),
    occurred_at: v.number(),
    related_event_id: v.optional(v.id("credential_status_events")),
  }).index("by_credential_time", ["credential_id", "occurred_at"]),

  credential_revocations: defineTable({
    credential_id: v.id("credentials"),
    revocation_reason: v.string(),
    revoked_by: v.id("users"),
    revoked_at: v.number(),
    external_status_reference: v.optional(v.string()),
    status_update_result: v.optional(v.any()),
  }).index("by_credential", ["credential_id"]),

  credential_renewals: defineTable({
    previous_credential_id: v.id("credentials"),
    new_credential_id: v.id("credentials"),
    renewal_reason: v.optional(v.string()),
    initiated_by: v.id("users"),
    approved_by: v.optional(v.id("users")),
    renewed_at: v.number(),
  }).index("by_previous_credential", ["previous_credential_id"]),

  credential_shares: defineTable({
    credential_id: v.id("credentials"),
    holder_id: v.optional(v.id("users")),
    share_type: v.string(),
    access_policy: v.any(),
    share_token_hash: v.optional(v.string()),
    expires_at: v.optional(v.number()),
    created_at: v.number(),
    revoked_at: v.optional(v.number()),
  }).index("by_credential", ["credential_id"]),

  credential_verification_events: defineTable({
    credential_id: v.id("credentials"),
    verification_reference: v.string(),
    result: v.string(),
    verification_method: v.string(),
    verified_at: v.number(),
    request_metadata: v.optional(v.any()),
  })
    .index("by_credential_time", ["credential_id", "verified_at"])
    .index("by_verification_reference", ["verification_reference"]),

  credential_templates: defineTable({
    workspace_id: v.id("workspaces"),
    name: v.string(),
    description: v.optional(v.string()),
    template_category: v.optional(v.string()),
    current_version_id: v.optional(v.id("template_versions")),
    template_status: v.string(),
    created_by: v.id("users"),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_workspace", ["workspace_id"])
    .index("by_workspace_status", ["workspace_id", "template_status"]),

  template_versions: defineTable({
    template_id: v.id("credential_templates"),
    version_number: v.number(),
    layout_definition: v.any(),
    field_bindings: v.any(),
    design_tokens: v.any(),
    page_configuration: v.any(),
    published_by: v.optional(v.id("users")),
    published_at: v.optional(v.number()),
    created_at: v.number(),
  }).index("by_template_version", ["template_id", "version_number"]),

  brand_kits: defineTable({
    workspace_id: v.id("workspaces"),
    name: v.string(),
    logo_asset_id: v.optional(v.id("credential_assets")),
    color_tokens: v.any(),
    typography_config: v.any(),
    asset_config: v.any(),
    is_default: v.boolean(),
    created_at: v.number(),
    updated_at: v.number(),
  }).index("by_workspace", ["workspace_id"]),

  credential_assets: defineTable({
    workspace_id: v.id("workspaces"),
    asset_type: v.string(),
    storage_object_key: v.string(),
    filename: v.string(),
    mime_type: v.string(),
    file_size: v.number(),
    checksum: v.optional(v.string()),
    scan_status: v.string(),
    visibility: v.string(),
    created_by: v.id("users"),
    created_at: v.number(),
  }).index("by_workspace", ["workspace_id"]),

  audit_logs: defineTable({
    workspace_id: v.optional(v.id("workspaces")),
    actor_id: v.optional(v.id("users")),
    action: v.string(),
    resource_type: v.string(),
    resource_id: v.optional(v.string()),
    result: v.string(),
    occurred_at: v.number(),
    metadata: v.optional(v.any()),
  })
    .index("by_workspace_time", ["workspace_id", "occurred_at"])
    .index("by_actor_time", ["actor_id", "occurred_at"]),

  security_events: defineTable({
    workspace_id: v.optional(v.id("workspaces")),
    actor_id: v.optional(v.id("users")),
    event_type: v.string(),
    severity: v.string(),
    status: v.string(),
    occurred_at: v.number(),
    details: v.optional(v.any()),
  }).index("by_severity_time", ["severity", "occurred_at"]),
});