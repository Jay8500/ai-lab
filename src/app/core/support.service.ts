import { inject, Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { clean } from './text-clean';
import { SupabaseService } from './supabase.service';
import { TenantService } from './tenant.service';

export interface TicketInput {
  summary: string;
  details: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  screenshot: File | null;
}

/**
 * Circles support bridge. Tickets are stored in this project's support_tickets table
 * (tenant context attached) so they are never lost; the super admin sees them in
 * Admin → Support, and a Circles sync (edge function / webhook) can push them on.
 */
@Injectable({ providedIn: 'root' })
export class SupportService {
  private readonly sb = inject(SupabaseService);
  private readonly auth = inject(AuthService);
  private readonly tenant = inject(TenantService);

  readonly open = signal(false);

  /**
   * Opens Circles in a new tab, already signed in as this user (separate session,
   * so signing out of one app never signs out of the other). Tickets raised here
   * reach the Spread Apps team in Circles; there the user sees replies and status.
   */
  async openCircles(): Promise<void> {
    // Open the tab right away (inside the click) so pop-up blockers allow it.
    const tab = window.open('about:blank', '_blank');
    let url = 'https://circles.spreadapps.in/help-desk?app=ailab';
    try {
      const { data } = await this.sb.client.functions.invoke('circles-sso', { body: {} });
      if (data?.token_hash) url = `https://circles.spreadapps.in/sso#t=${encodeURIComponent(data.token_hash)}&app=ailab`;
    } catch {
      /* fall back to the Circles sign-in */
    }
    if (tab) tab.location.href = url;
    else location.href = url;
  }

  async submit(input: TicketInput): Promise<string> {
    const tenantId = this.tenant.tenant()?.id ?? null;
    const uid = this.auth.profile()?.id;
    if (!uid) throw new Error('Please sign in to raise a ticket');

    let screenshot_path: string | null = null;
    if (input.screenshot) {
      const ext = input.screenshot.name.split('.').pop()?.toLowerCase() || 'png';
      screenshot_path = `${tenantId ?? 'platform'}/${crypto.randomUUID()}.${ext}`;
      const { error } = await this.sb.client.storage
        .from('support')
        .upload(screenshot_path, input.screenshot, { contentType: input.screenshot.type });
      if (error) throw new Error(`Screenshot upload failed: ${error.message}`);
    }

    const { data, error } = await this.sb.client
      .from('support_tickets')
      .insert(clean({
        tenant_id: tenantId,
        created_by: uid,
        reporter_email: this.auth.profile()?.email,
        summary: input.summary,
        details: `${input.details}\n\n— context: lab=${this.tenant.slug() ?? 'platform'}, ua=${navigator.userAgent}`,
        priority: input.priority,
        screenshot_path,
        page_url: location.href,
      }))
      .select('id')
      .single();
    if (error) throw new Error(error.message);
    return (data.id as string).slice(0, 8).toUpperCase();
  }

  /** Star rating + idea / problem / praise, stored in the same support inbox. */
  async submitFeedback(rating: number, type: 'idea' | 'problem' | 'praise', message: string): Promise<void> {
    const uid = this.auth.profile()?.id;
    if (!uid) throw new Error('Please sign in to send feedback');
    const label = { idea: 'Idea', problem: 'Problem', praise: 'Praise' }[type];
    const { error } = await this.sb.client.from('support_tickets').insert(
      clean({
        kind: 'feedback',
        rating,
        tenant_id: this.tenant.tenant()?.id ?? null,
        created_by: uid,
        reporter_email: this.auth.profile()?.email,
        summary: `${label}: ${message.slice(0, 80)}`,
        details: message,
        priority: type === 'problem' ? 'high' : 'low',
        page_url: location.href,
      }),
    );
    if (error) throw error;
  }
}
