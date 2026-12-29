import type { SimEvent } from './types';

export type EventListener = (event: SimEvent) => void;

export class EventBus {
  private listeners = new Set<EventListener>();
  private effectAudience?: () => number[];
  private audienceActorId?: string;

  /** Snapshot permitted teams at emission; restore the prior scope even on errors or nested actions. */
  withEffectAudience<T>(audience: () => number[], run: () => T, actorId?: string): T {
    const previous = this.effectAudience;
    const previousActor = this.audienceActorId;
    this.effectAudience = audience;
    this.audienceActorId = actorId;
    try { return run(); } finally { this.effectAudience = previous; this.audienceActorId = previousActor; }
  }

  subscribe(listener: EventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emit(event: SimEvent): void {
    if (this.effectAudience && event.type === 'attack' && event.attackerId === this.audienceActorId) {
      event = { ...event, sourceAudience: this.effectAudience() };
    }
    // These events carry positions but no actor identity. The server must not infer their source from
    // a later state, because the source may have moved by the time it filters a batch.
    if (this.effectAudience && (event.type === 'projectile' || event.type === 'zap_fx' || event.type === 'lightning_arc' ||
      event.type === 'explosion' || event.type === 'search_pulse' || event.type === 'door_toggled' || event.type === 'barrel_rolled' ||
      event.type === 'chest_opened' || event.type === 'gesture' || event.type === 'brewed' || event.type === 'item_pickup' || event.type === 'trap_triggered' ||
      event.type === 'sconce_lit' || event.type === 'enemy_alert')) {
      event = { ...event, effectAudience: this.effectAudience() };
    }
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}
