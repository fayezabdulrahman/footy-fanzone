import App from './App'
import { useFootball } from './context/useFootball'

function CompetitionApp() {
  const { competition } = useFootball()
  return <App key={competition.id} />
}

export default CompetitionApp
