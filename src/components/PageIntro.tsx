interface PageIntroProps {
  title: string
  description: string
}

export function PageIntro({ title, description }: PageIntroProps) {
  return (
    <header className="page-intro">
      <div className="container">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </header>
  )
}
