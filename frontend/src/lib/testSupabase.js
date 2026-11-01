import { supabase } from './supabase'

export async function testerConnexion() {
  try {
    const { data, error } = await supabase.auth.getSession()

    if (error) {
      console.error('Erreur Supabase :', error.message)
      return
    }

    console.log('Connexion au service Supabase réussie.')
    console.log('Session utilisateur :', data.session ? 'Active' : 'Aucune session')
  } catch (err) {
    console.error('Échec de connexion :', err.message)
  }
}
