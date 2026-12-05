import type { Project } from '../types'
import { assetIds } from './assets'
import { getAsset, getProject, putAsset, putProject } from './db'
import { normalizeProject } from './defaults'
import { ensureSession, supabase } from './supabase'

// Ubah dua konstanta ini kalau nama tabel / bucket di Supabase kamu berbeda.
const TABLE = 'wrapped_projects'
const BUCKET = 'wrapped-assets'
const UPLOADED_KEY = 'iw-uploaded-assets'

const uploaded = (): Set<string> => {
  try { return new Set<string>(JSON.parse(localStorage.getItem(UPLOADED_KEY) || '[]')) } catch { return new Set() }
}
const need = () => { if (!supabase) throw new Error('Supabase belum dikonfigurasi'); return supabase }

export interface CloudRow { id: string; title: string; updated_at: string }

export interface CloudSaveResult { failed: { id: string; reason: string }[] }

export async function saveToCloud(project: Project): Promise<CloudSaveResult> {
  const sb = need()
  const uid = await ensureSession()
  const done = uploaded()
  const failed: CloudSaveResult['failed'] = []
  for (const id of assetIds(project)) {
    const key = `${uid}/${id}`
    if (done.has(key)) continue
    const a = await getAsset(id)
    if (!a) continue
    const { error } = await sb.storage.from(BUCKET).upload(key, a.blob, { upsert: true, contentType: a.type || 'application/octet-stream' })
    if (error) { failed.push({ id, reason: error.message }); continue } // jangan batalkan seluruh simpan
    done.add(key)
  }
  try { localStorage.setItem(UPLOADED_KEY, JSON.stringify([...done])) } catch { /* abaikan */ }
  const { error } = await sb.from(TABLE).upsert({ id: project.id, owner_id: uid, title: project.title, data: project, updated_at: new Date().toISOString() })
  if (error) throw error
  return { failed }
}

export async function listCloud(): Promise<CloudRow[]> {
  const sb = need()
  await ensureSession()
  const { data, error } = await sb.from(TABLE).select('id,title,updated_at').order('updated_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as CloudRow[]
}

export async function loadFromCloud(id: string): Promise<Project> {
  const sb = need()
  const uid = await ensureSession()
  const { data, error } = await sb.from(TABLE).select('data').eq('id', id).single()
  if (error) throw error
  const project = normalizeProject(data.data as Project)
  for (const aid of assetIds(project)) {
    if (await getAsset(aid)) continue
    const { data: blob } = await sb.storage.from(BUCKET).download(`${uid}/${aid}`)
    if (blob) await putAsset(aid, blob)
  }
  const local = await getProject(project.id)
  if (local && local.updatedAt > project.updatedAt) return local // jangan timpa data lokal yang lebih baru
  await putProject(project)
  return project
}

export async function deleteFromCloud(id: string): Promise<void> {
  const { error } = await need().from(TABLE).delete().eq('id', id)
  if (error) throw error
}
