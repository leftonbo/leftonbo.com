import { WorkIndex } from '../components/WorkIndex'
import type { Work } from '../content/types'

interface WorksPageProps {
  works: readonly Work[]
}

export function WorksPage({ works }: WorksPageProps) {
  return <WorkIndex works={works} />
}
