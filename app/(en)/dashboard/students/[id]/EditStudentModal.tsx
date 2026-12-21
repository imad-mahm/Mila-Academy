'use client'

import { useState } from 'react'
import type { StudentRow } from '../data'
import { updateStudent, type TeamRow } from '../api'
import { Button, Grid, Modal, SelectField, TextField, Toggle } from '../../components/admin-ui'
import { toast } from '../../components/toast'

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']

/** Admin only. Payments are edited in their own tab. */
export default function EditStudentModal({ student, teams, onClose, onSaved }: {
  student: StudentRow; teams: TeamRow[]; onClose: () => void; onSaved: (s: StudentRow) => void
}) {
  const [form, setForm] = useState(() => ({
    name: student.name,
    dob: student.dob ?? '',
    nationality: student.nationality ?? '',
    position: student.position ?? '',
    jersey_number: String(student.jersey_number ?? ''),
    team_id: student.team_id ?? '',
    parent_name: student.parent_name ?? '',
    parent_phone: student.parent_phone ?? '',
    parent_whatsapp: student.parent_whatsapp ?? '',
    emergency_contact: student.emergency_contact ?? '',
    blood_type: student.blood_type ?? '',
    allergies: student.allergies ?? '',
    injuries: student.injuries ?? '',
    doctor_contact: student.doctor_contact ?? '',
    insured: !!student.insured,
  }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof form) => (v: string | boolean) => setForm(p => ({ ...p, [k]: v }))

  async function save() {
    setSaving(true)
    setError('')
    const academy = teams.find(t => t.id === form.team_id)?.academy ?? student.academy
    try {
      const updated = await updateStudent(student.id, {
        ...form,
        name: form.name.trim(),
        dob: form.dob || null,
        jersey_number: form.jersey_number === '' ? null : parseInt(form.jersey_number),
        team_id: form.team_id || null,
        // Only when it changes: the API then moves the linked login too.
        ...(academy !== student.academy && { academy }),
      })
      onSaved(updated)
      toast('Student updated', 'success')
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save')
      setSaving(false)
    }
  }

  return (
    <Modal
      title="Edit student"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => void save()} disabled={saving || !form.name.trim()}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </>
      }
    >
      <Grid min={220}>
        <TextField label="Full name" value={form.name} onChange={set('name')} required />
        <TextField label="Date of birth" value={form.dob} onChange={set('dob')} type="date" />
        <TextField label="Nationality" value={form.nationality} onChange={set('nationality')} />
        <TextField label="Position" value={form.position} onChange={set('position')} />
        <TextField label="Jersey number" value={form.jersey_number} onChange={set('jersey_number')} type="number" />
        <SelectField label="Team" value={form.team_id} onChange={set('team_id')}
          options={[{ value: '', label: 'No team' }, ...teams.map(t => ({ value: t.id, label: `${t.name} (${t.academy})` }))]} />
        <TextField label="Parent / guardian name" value={form.parent_name} onChange={set('parent_name')} />
        <TextField label="Parent phone" value={form.parent_phone} onChange={set('parent_phone')} type="tel" />
        <TextField label="Parent WhatsApp" value={form.parent_whatsapp} onChange={set('parent_whatsapp')} placeholder="e.g. 96170123456" />
        <TextField label="Emergency contact" value={form.emergency_contact} onChange={set('emergency_contact')} />
        <SelectField label="Blood type" value={form.blood_type} onChange={set('blood_type')}
          options={[{ value: '', label: 'Not set' }, ...BLOOD_TYPES.map(v => ({ value: v, label: v }))]} />
        <TextField label="Allergies" value={form.allergies} onChange={set('allergies')} />
        <TextField label="Injury history" value={form.injuries} onChange={set('injuries')} />
        <TextField label="Doctor / contact" value={form.doctor_contact} onChange={set('doctor_contact')} />
      </Grid>
      <Toggle label="Insured" checked={form.insured} onChange={set('insured')} />
      {error && <p role="alert" style={{ color: '#f87171', fontSize: 13, margin: 0 }}>{error}</p>}
    </Modal>
  )
}
