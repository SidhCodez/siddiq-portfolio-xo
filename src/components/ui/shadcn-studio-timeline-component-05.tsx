'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, CheckIcon, ChevronDownIcon, CopyIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ChangeKind = 'new' | 'updates' | 'fixes'
export type ChipTone = 'primary' | 'secondary' | 'destructive'

export interface ChangeGroup {
  kind: ChangeKind
  label?: string
  items: string[]
  tags?: string[]
  defaultOpen?: boolean
}

export interface ReleaseChip {
  label: string
  tone?: ChipTone
  icon?: { src: string; alt: string; darkSrc?: string }
}

export type ReleaseBlock =
  | { type: 'paragraph'; text: ReactNode }
  | { type: 'list'; items: ReactNode[]; title?: string }
  | { type: 'image'; src: string; alt: string; bordered?: boolean }
  | { type: 'chips'; items: ReleaseChip[] }
  | { type: 'code'; code: string }
  | { type: 'embed'; src: string; title: string }

export interface Release {
  version: string
  date: string
  title: string
  summary?: ReactNode
  blocks?: ReleaseBlock[]
  changes?: ChangeGroup[]
  linkUrl?: string
  linkLabel?: string
}

export interface TimelineComponent05Props {
  releases: Release[]
  title?: string
  description?: string
  className?: string
}

const kindLabels: Record<ChangeKind, string> = { new: 'New', updates: 'Updates', fixes: 'Bug Fixes' }
const kindTone: Record<ChangeKind, ChipTone> = { new: 'primary', updates: 'secondary', fixes: 'destructive' }
const toneClasses: Record<ChipTone, string> = {
  primary: 'bg-accent/15 text-accent',
  secondary: 'bg-secondary/15 text-secondary',
  destructive: 'bg-red-500/15 text-red-300',
}
type TokenKind = 'string' | 'keyword' | 'literal' | 'comment' | 'plain'
const tokenClasses: Record<TokenKind, string> = { string: 'text-accent', keyword: 'text-red-300', literal: 'text-ink font-semibold', comment: 'text-muted', plain: '' }
const tokenPattern = /(\/\/[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:const|let|var|new|false|null)\b|\b(?:true|[A-Z][A-Za-z0-9]*)\b)/g
const classifyToken = (value: string): TokenKind => value.startsWith('//') ? 'comment' : value.startsWith('"') || value.startsWith("'") ? 'string' : /^(const|let|var|new|false|null)$/.test(value) ? 'keyword' : 'literal'
const tokenize = (code: string) => code.split(tokenPattern).map((text, index) => ({ text, kind: index % 2 === 1 ? classifyToken(text) : 'plain' as const })).filter((token) => token.text)

function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }, [])
  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(code)
      else { const area = document.createElement('textarea'); area.value = code; area.style.position = 'fixed'; area.style.left = '-9999px'; document.body.append(area); area.select(); document.execCommand('copy'); area.remove() }
      setCopied(true)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => setCopied(false), 1500)
    } catch { setCopied(false) }
  }
  return <div className='relative rounded-[3px] border border-border-surface bg-bg p-3 font-mono text-xs'><pre className='overflow-x-auto' tabIndex={0} aria-label='Code example'><code>{tokenize(code).map((token, index) => <span key={index} className={tokenClasses[token.kind]}>{token.text}</span>)}</code></pre><button type='button' onClick={handleCopy} className='absolute bottom-2 right-2 rounded border border-border-surface bg-surface p-1.5 text-ink' aria-label={copied ? 'Copied' : 'Copy code'}>{copied ? <CheckIcon className='size-3' /> : <CopyIcon className='size-3' />}</button><span className='sr-only' role='status' aria-live='polite'>{copied ? 'Code copied to clipboard' : ''}</span></div>
}

function ChangeAccordionItem({ group }: { group: ChangeGroup }) {
  const [open, setOpen] = useState(group.defaultOpen ?? false)
  const baseId = useId(); const panelId = `${baseId}-panel`; const triggerId = `${baseId}-trigger`
  return <div className='border-t border-border-surface'><button id={triggerId} type='button' aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)} className='flex w-full items-center justify-between gap-4 py-3 text-left text-sm font-semibold'><span className={cn('rounded-[2px] px-2 py-1 text-[10px] uppercase tracking-eyebrow', toneClasses[kindTone[group.kind]])}>{group.label ?? kindLabels[group.kind]}</span><ChevronDownIcon className={cn('size-4 text-muted transition-transform', open && 'rotate-180')} aria-hidden='true' /></button><div id={panelId} role='region' aria-labelledby={triggerId} hidden={!open} className='pb-3'><ul className='list-inside list-disc space-y-2 text-sm text-muted'>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>{group.tags?.length ? <div className='mt-3 flex flex-wrap gap-2'>{group.tags.map((tag) => <span key={tag} className='rounded-[2px] bg-accent/10 px-2 py-1 font-mono text-[10px] text-accent'>{tag}</span>)}</div> : null}</div></div>
}

function ReleaseBlockView({ block }: { block: ReleaseBlock }) {
  if (block.type === 'paragraph') return <p className='text-sm leading-relaxed text-muted'>{block.text}</p>
  if (block.type === 'list') return <div className='space-y-2'>{block.title ? <p className='text-sm font-semibold text-ink'>{block.title}</p> : null}<ul className='ml-1 list-inside list-disc space-y-2 text-sm text-muted'>{block.items.map((item, index) => <li key={index}>{item}</li>)}</ul></div>
  if (block.type === 'image') return <img src={block.src} alt={block.alt} className={cn('w-full rounded-[3px]', block.bordered && 'border border-border-surface')} />
  if (block.type === 'chips') return <div className='flex flex-wrap gap-2'>{block.items.map((chip) => <span key={chip.label} className={cn('rounded-[2px] px-2.5 py-1 text-[10px] font-bold uppercase tracking-eyebrow', toneClasses[chip.tone ?? 'secondary'])}>{chip.label}</span>)}</div>
  if (block.type === 'code') return <CopyCode code={block.code} />
  return <div className='overflow-hidden rounded-[3px] border border-border-surface bg-bg'><iframe title={block.title} src={block.src} width='504' height='540' loading='lazy' className='block h-[540px] w-full' /></div>
}

function ReleaseContent({ release }: { release: Release }) {
  return <div className='space-y-4'><div><h3 className='font-fraunces text-2xl font-semibold text-ink'>{release.title}</h3>{release.summary ? <p className='mt-2 text-sm leading-relaxed text-muted'>{release.summary}</p> : null}</div>{release.blocks?.map((block, index) => <ReleaseBlockView key={index} block={block} />)}{release.linkUrl ? <a href={release.linkUrl} target={release.linkUrl.startsWith('/') ? undefined : '_blank'} rel={release.linkUrl.startsWith('/') ? undefined : 'noopener noreferrer'} className='inline-flex items-center gap-2 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent hover:text-accent-strong'>{release.linkLabel ?? 'Read more'}<ArrowUpRight className='size-3.5' aria-hidden='true' /></a> : null}{release.changes?.length ? <div className='-mt-1'>{release.changes.map((group) => <ChangeAccordionItem key={`${group.kind}-${group.label ?? ''}`} group={group} />)}</div> : null}</div>
}

export default function TimelineComponent05({ releases, title = 'Community notes', description = 'Events, conversations, and lessons from the communities shaping my work.', className }: TimelineComponent05Props) {
  return <section className={cn('flex flex-col items-start', className)} aria-label={title}><header className='mb-10 w-full border-b border-border-surface pb-7 text-center'><h2 className='font-fraunces text-3xl font-semibold tracking-tight text-ink md:text-5xl'>{title}</h2><p className='mx-auto mt-3 max-w-2xl text-base text-muted'>{description}</p></header><ol className='w-full'>{releases.map((release, index) => <li key={`${release.version}-${release.title}`} id={String(index + 1)} className='relative flex scroll-mt-24 gap-3 md:gap-6'><div className='hidden w-32 shrink-0 flex-col items-end gap-2 pt-1 text-right md:flex'><span className='rounded-[2px] bg-accent px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-bg'>{release.version}</span><span className='font-mono text-[10px] uppercase tracking-wider text-muted'>{release.date}</span></div><div className='flex shrink-0 flex-col items-center' aria-hidden='true'><div className='mt-1 flex size-5 items-center justify-center rounded-full bg-accent/20'><span className='size-2.5 rounded-full bg-accent' /></div>{index < releases.length - 1 ? <span className='w-px flex-1 bg-border-surface' /> : null}</div><article className='min-w-0 flex-1 pb-12 pl-1 md:pl-3'><div className='mb-3 flex items-center gap-2 md:hidden'><span className='rounded-[2px] bg-accent px-2 py-1 font-mono text-[10px] font-bold text-bg'>{release.version}</span><span className='font-mono text-[10px] uppercase tracking-wider text-muted'>{release.date}</span></div><ReleaseContent release={release} /></article></li>)}</ol></section>
}
