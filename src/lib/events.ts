import { EventEmitter } from 'events';

export interface RealtimeEventPayload {
  type:
    | 'PROBLEM_MAPPED'
    | 'PROBLEM_LOCKED'
    | 'ROUND1_SCORE_FINALIZED'
    | 'ROUND1_SCORE_UNLOCKED'
    | 'ROUND1_RESULTS_PUBLISHED'
    | 'ROUND2_SCORE_FINALIZED'
    | 'ROUND2_SCORE_UNLOCKED'
    | 'FINAL_RESULTS_READY'
    | 'FINAL_RESULTS_PUBLISHED'
    | 'DISPLAY_SCENE_CHANGE'
    | 'EMERGENCY_STATE_CHANGE'
    | 'DATABASE_RESET'
    | 'PING';
  data?: any;
  timestamp: string;
}

class EventBus extends EventEmitter {
  private static instance: EventBus;

  private constructor() {
    super();
    this.setMaxListeners(200);
  }

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  public broadcast(type: RealtimeEventPayload['type'], data?: any) {
    const payload: RealtimeEventPayload = {
      type,
      data,
      timestamp: new Date().toISOString(),
    };
    this.emit('realtime_event', payload);
  }
}

export const eventBus = EventBus.getInstance();
