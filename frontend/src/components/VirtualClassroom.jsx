import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useAnimations, useGLTF } from '@react-three/drei'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

function ProfessorAvatarFallback() {
  const { scene } = useGLTF('/models/professeur.glb')

  return (
    <group position={[1.25, -0.06, -0.15]} scale={1.15}>
      <primitive object={scene} />
    </group>
  )
}

function AnimatedProfessor({ coursDemarre }) {
  const group = useRef()
  const { scene } = useGLTF('/models/Business_Male_01.glb')
  const { animations } = useGLTF('/models/m_gestic_talk_neutral_01.glb')

  const clonedScene = useMemo(() => clone(scene), [scene])
  const { actions } = useAnimations(animations, group)

  useEffect(() => {
    const clip = animations[0]
    const action = clip ? actions[clip.name] : null

    if (!action) return

    if (coursDemarre) {
      action.reset()
      action.fadeIn(0.35)
      action.play()
    } else {
      action.fadeOut(0.25)
    }

    return () => {
      action.fadeOut(0.15)
    }
  }, [actions, animations, coursDemarre])

  return (
    <group ref={group} position={[1.25, -0.06, -0.15]} scale={1.15}>
      <primitive object={clonedScene} />
    </group>
  )
}
function ClassroomScene({ coursDemarre }) {
  return (
    <>
      <color attach="background" args={['#eaf0f7']} />

      <ambientLight intensity={1.1} />
      <directionalLight
        position={[4, 7, 5]}
        intensity={2}
        castShadow
      />
      <pointLight position={[-3, 3, 2]} intensity={0.5} />

      {/* Sol */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.04, 0]}
        receiveShadow
      >
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#c9d4e0" roughness={0.9} />
      </mesh>

      {/* Mur du fond */}
      <mesh position={[0, 2.4, -3.1]}>
        <boxGeometry args={[9, 4.8, 0.16]} />
        <meshStandardMaterial color="#e0e8f1" />
      </mesh>

      {/* Tableau */}
      <mesh position={[-1.1, 2.05, -2.98]}>
        <boxGeometry args={[4.5, 2.25, 0.12]} />
        <meshStandardMaterial color="#203c43" roughness={0.75} />
      </mesh>

      {/* Cadre du tableau */}
      <mesh position={[-1.1, 0.9, -2.89]}>
        <boxGeometry args={[4.65, 0.08, 0.12]} />
        <meshStandardMaterial color="#9ba9b6" metalness={0.3} />
      </mesh>

      {/* Traits de craie décoratifs */}
      <mesh position={[-1.75, 2.55, -2.905]}>
        <boxGeometry args={[2.5, 0.025, 0.015]} />
        <meshStandardMaterial color="#dce9e4" />
      </mesh>

      <mesh position={[-1.45, 2.12, -2.905]}>
        <boxGeometry args={[1.8, 0.018, 0.015]} />
        <meshStandardMaterial color="#dce9e4" />
      </mesh>

      <mesh position={[-1.75, 1.72, -2.905]}>
        <boxGeometry args={[2.5, 0.018, 0.015]} />
        <meshStandardMaterial color="#dce9e4" />
      </mesh>

      {/* Petite estrade */}
      <mesh position={[0.8, 0.1, -1.5]}>
        <boxGeometry args={[3.6, 0.2, 1.2]} />
        <meshStandardMaterial color="#aab7c6" />
      </mesh>

      <Suspense fallback={null}>
        <AnimatedProfessor coursDemarre={coursDemarre} />
      </Suspense>

      <OrbitControls
        makeDefault
        target={[0, 1.25, -0.5]}
        minDistance={4}
        maxDistance={10}
        maxPolarAngle={Math.PI / 2}
        enablePan={false}
      />
    </>
  )
}

export default function VirtualClassroom() {
  const [matiere, setMatiere] = useState('Mathématiques')
  const [coursDemarre, setCoursDemarre] = useState(false)
  const [lecon, setLecon] = useState('Les bases du cours')

  return (
    <section className="iq-virtual-classroom">
      <header className="iq-vc-header">
        <div>
          <span className="tag">IQ PROFESSEUR 3D</span>
          <h2>Ta salle de classe virtuelle</h2>
          <p>
            Apprends avec un professeur virtuel dans un environnement
            pédagogique en trois dimensions.
          </p>
        </div>

        <span className="iq-vc-status">
          <span />
          Démonstration locale
        </span>
      </header>

      <div className="iq-vc-layout">
        <div className="iq-vc-scene">
          <div className="iq-vc-scene-label">
            <span>ESPACE 3D</span>
            <span>Fais glisser pour observer la salle</span>
          </div>

          <Canvas
            camera={{ position: [0, 2.8, 7.5], fov: 43 }}
            shadows
            dpr={[1, 1.5]}
          >
            <ClassroomScene coursDemarre={coursDemarre} />
          </Canvas>

          <div className="iq-vc-avatar-label">
            <span className="iq-vc-avatar-dot" />
            Professeur virtuel · Avatar provisoire
          </div>
        </div>

        <aside className="iq-vc-panel">
          <div className="iq-vc-panel-title">
            <span className="tag">ESPACE DU COURS</span>
            <h3>Préparer une leçon</h3>
            <p>Configure la démonstration de ton cours.</p>
          </div>

          <label htmlFor="iq-vc-subject">Matière</label>
          <select
            id="iq-vc-subject"
            value={matiere}
            onChange={(event) => setMatiere(event.target.value)}
          >
            <option>Mathématiques</option>
            <option>Physique</option>
            <option>Chimie</option>
            <option>Informatique</option>
            <option>Biologie</option>
            <option>Histoire</option>
            <option>Géographie</option>
          </select>

          <label htmlFor="iq-vc-lesson">Titre de la leçon</label>
          <input
            id="iq-vc-lesson"
            value={lecon}
            onChange={(event) => setLecon(event.target.value)}
            maxLength={100}
            placeholder="Exemple : Les équations"
          />

          <div className="iq-vc-lesson-card">
            <span>TABLEAU DU PROFESSEUR</span>
            <strong>{matiere}</strong>
            <p>{lecon || 'Aucun titre renseigné'}</p>
          </div>

          <button
            type="button"
            className="iq-vc-start"
            onClick={() => setCoursDemarre(!coursDemarre)}
          >
            {coursDemarre ? 'Terminer la démonstration' : 'Lancer la démonstration'}
          </button>

          <div className="iq-vc-status-message">
            <span className={coursDemarre ? 'active' : ''} />
            {coursDemarre
              ? 'Démonstration lancée. La salle 3D est prête.'
              : 'En attente du démarrage du cours.'}
          </div>

          <p className="iq-vc-disclaimer">
            Version de construction : le professeur 3D est un avatar
            provisoire. La voix IA, les explications automatiques et
            l’écriture intelligente au tableau seront intégrées dans
            les prochaines étapes.
          </p>
        </aside>
      </div>
    </section>
  )
}