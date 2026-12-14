import { CodeXml, Copy } from 'lucide-react'
import { Button } from '../system/ui'
import './examples.css'

export type CopyValue = (value: string) => void
export type DemoProps = { copy: CopyValue; sub?: string; feedback: (value: string) => void }
export function Intro({ title, description }: { title: string; description: string }) {
  return (
    <div className="intro">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  )
}
export function Code({ value, copy }: { value: string; copy: CopyValue }) {
  return (
    <details className="code">
      <summary>
        <CodeXml size={18} />
        View code
      </summary>
      <div>
        <Button variant="secondary" size="sm" onClick={() => copy(value)}>
          <Copy />
          Copy code
        </Button>
        <pre tabIndex={0}>{value}</pre>
      </div>
    </details>
  )
}
