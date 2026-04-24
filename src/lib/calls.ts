import { supabase } from './supabase'

export type CallStatus = 'ringing' | 'ongoing' | 'ended'

export type CallSession = {
  id: string
  caller_id: string
  lawyer_id: string
  channel_name: string
  status: CallStatus
  created_at: string
}

export async function createCallSession(callerId: string, lawyerId: string) {
  const channelName = `call_${callerId}_${lawyerId}_${Date.now()}`
  const { data, error } = await supabase
    .from('call_sessions')
    .insert({
      caller_id: callerId,
      lawyer_id: lawyerId,
      channel_name: channelName,
      status: 'ringing',
    })
    .select('*')
    .single()

  if (error) throw error
  return data as CallSession
}

export async function updateCallSessionStatus(sessionId: string, status: CallStatus) {
  const { data, error } = await supabase
    .from('call_sessions')
    .update({ status })
    .eq('id', sessionId)
    .select('*')
    .single()

  if (error) throw error
  return data as CallSession
}

export function subscribeCallSession(sessionId: string, onUpdate: (session: CallSession) => void) {
  const channel = supabase
    .channel(`call_session_${sessionId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'call_sessions',
        filter: `id=eq.${sessionId}`,
      },
      (payload) => {
        onUpdate(payload.new as CallSession)
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}

export function subscribeIncomingCalls(lawyerId: string, onIncoming: (session: CallSession) => void) {
  const channel = supabase
    .channel(`incoming_calls_${lawyerId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'call_sessions',
        filter: `lawyer_id=eq.${lawyerId}`,
      },
      (payload) => {
        const session = payload.new as CallSession
        if (session.status === 'ringing') {
          onIncoming(session)
        }
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}
