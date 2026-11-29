import { useCallback, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, useAnimations, useGLTF } from '@react-three/drei'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { Quaternion, Vector3 } from 'three'
import AIProfessorPanel from './AIProfessorPanel'

function ProfessorAvatarFallback() {
  const { scene } = useGLTF('/models/professeur.glb')

  return (
    <group position={[1.25, -0.06, -0.15]} scale={1.15}>
      <primitive object={scene} />
    </group>
  )
}

function AnimatedProfessor({ coursDemarre, professeurParle, dureeParole, evenementParole, onDiagnostic }) {
  const group = useRef()
  const { scene } = useGLTF('/models/Business_Male_01.glb')
  const { animations } = useGLTF('/models/m_gestic_talk_neutral_01.glb')

  const clonedScene = useMemo(() => clone(scene), [scene])
  // DIAGNOSTIC TEMPORAIRE DES OS DU PROFESSEUR
  useEffect(() => {
    const osTrouves = []

    clonedScene.traverse(objet => {
      if (objet.isBone) {
        osTrouves.push({
          nom: objet.name,
          parent: objet.parent?.name || 'Aucun'
        })
      }
    })

    console.log('[IQ DIAGNOSTIC TOUS LES OS]', osTrouves)
    console.log('[IQ DIAGNOSTIC OS YEUX]', osTrouves.filter(os =>
      /eye|eyelid|lid|blink|brow|lash|pupil|orb|face/i.test(os.nom)
    ))
  }, [clonedScene])

  // Recherche de la machoire du professeur.
  const machoireBone = useMemo(() => {
    let osMachoire = null

    clonedScene.traverse(objet => {
      if (objet.isBone && objet.name === 'Bip01_MJaw') {
        osMachoire = objet
      }
    })

    return osMachoire
  }, [clonedScene])

  const machoireRepos = useMemo(
    () => machoireBone?.quaternion.clone() || new Quaternion(),
    [machoireBone]
  )

  const axeMachoire = useMemo(() => new Vector3(0, 0, 1), [])
  const ouvertureMachoireRef = useRef(0)
  const deltaMachoireRef = useRef(new Quaternion())
  // IQ : detection des os des levres.
  const osLevres = useMemo(() => {
    const specifications = [
      { nom: 'MBottomLip', axe: [0.511681, -0.111210, 0.851948], gain: 0.65 },
      { nom: 'MUpperLip', axe: [-0.000143, 0.000101, 0.999999985], gain: 0.45 },
      { nom: 'LUpperlip', axe: [-0.996129, 0.042993, -0.076678], gain: 0.55 },
      { nom: 'RUpperlip', axe: [0.482419, -0.485898, 0.728818], gain: 0.40 },
      { nom: 'LMouthBottom', axe: [-0.997892, 0.032739, -0.056036], gain: 0.50 },
      { nom: 'RMouthBottom', axe: [-0.100588, -0.966602, 0.235719], gain: 0.50 }
    ]

    const osTrouves = new Map()

    clonedScene.traverse(objet => {
      if (objet.isBone) {
        osTrouves.set(objet.name, objet)
      }
    })

    const resultat = specifications.map(specification => {
      const bone = osTrouves.get(specification.nom)

      if (!bone) {
        console.warn('[IQ LEVRES] Os introuvable :', specification.nom)
        return null
      }

      return {
        nom: specification.nom,
        bone,
        repos: bone.quaternion.clone(),
        axe: new Vector3(...specification.axe).normalize(),
        gain: specification.gain,
        rotation: new Quaternion()
      }
    }).filter(Boolean)

    console.log(
      '[IQ LEVRES] Os detectes :',
      resultat.map(os => os.nom)
    )

    return resultat
  }, [clonedScene])

  const valeursLevresRef = useRef({})
// IQ : references independantes des quatre os des paupieres.
  const osPaupieres = useMemo(() => {
    const noms = [
      'Bip01_REyeBlinkBottom',
      'Bip01_LEyeBlinkBottom',
      'Bip01_REyeBlinkTop',
      'Bip01_LEyeBlinkTop'
    ]

    const osTrouves = new Map()

    clonedScene.traverse(objet => {
      if (objet.isBone) {
        osTrouves.set(objet.name, objet)
      }
    })

    const resultat = noms.map(nom => {
      const bone = osTrouves.get(nom)

      if (!bone) {
        console.warn('[IQ PAUPIERES] Os introuvable :', nom)
        return null
      }

      return {
        nom,
        bone,
        repos: bone.quaternion.clone(),
        rotation: new Quaternion()
      }
    }).filter(Boolean)

    console.log(
      '[IQ PAUPIERES] Os detectes :',
      resultat.map(os => os.nom)
    )

    return resultat
  }, [clonedScene])

  useEffect(() => {
  console.log('[IQ PAUPIERES] DIAGNOSTIC SKINNING : debut')

  const resultats = []

  clonedScene.traverse(mesh => {
    if (!mesh.isSkinnedMesh || !mesh.skeleton) return

    const skinIndex = mesh.geometry.getAttribute('skinIndex')
    const skinWeight = mesh.geometry.getAttribute('skinWeight')

    const informationsOs = osPaupieres.map(os => {
      const indexOs = mesh.skeleton.bones.indexOf(os.bone)

      if (indexOs === -1) {
        return {
          os: os.nom,
          presentDansSkeleton: false,
          verticesInfluences: 0
        }
      }

      let verticesInfluences = 0

      if (skinIndex && skinWeight) {
        for (let i = 0; i < skinIndex.count; i++) {
          let influence = false

          for (let slot = 0; slot < 4; slot++) {
            const indices = [
              skinIndex.getX(i),
              skinIndex.getY(i),
              skinIndex.getZ(i),
              skinIndex.getW(i)
            ]

            const poids = [
              skinWeight.getX(i),
              skinWeight.getY(i),
              skinWeight.getZ(i),
              skinWeight.getW(i)
            ]

            if (indices[slot] === indexOs && poids[slot] > 0.0001) {
              influence = true
            }
          }

          if (influence) verticesInfluences++
        }
      }

      return {
        os: os.nom,
        presentDansSkeleton: true,
        indexDansSkeleton: indexOs,
        verticesInfluences
      }
    })

    resultats.push({
      maillage: mesh.name,
      os: informationsOs
    })
  })

  console.log("[IQ PAUPIERES] RESULTATS COMPLETS :\n" + JSON.stringify(resultats, null, 2))
  console.log('[IQ PAUPIERES] DIAGNOSTIC SKINNING : fin')
}, [clonedScene, osPaupieres])
const axesTestPaupieres = useMemo(() => [
    new Vector3(1, 0, 0),
    new Vector3(0, 1, 0),
    new Vector3(0, 0, 1)
  ], [])

  const testPaupieresRef = useRef({
    elapsed: 0,
    phase: -1,
    termine: false
  })

  const synchronisationVisemesRef = useRef({
    visemes: [],
    elapsed: 0,
    controlled: false,
    release: false
  })

  // SÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©paration des pistes d'animation du corps et du visage.
  const splitAnimations = useMemo(() => {
    const source = animations?.[0]
    if (!source) return []

    const facialPattern =
      /(MJaw|MBottomLip|MTongue|LMouthBottom|RMouthBottom|MUpperLip|RUpperlip|LUpperlip|RMouthCorner|LMouthCorner|EyeBlinkTop|EyeBlinkBottom)/i

    const bodyClip = source.clone()
    bodyClip.name = 'IQ_Professeur_Corps'
    bodyClip.tracks = source.tracks.filter(
      (track) => !facialPattern.test(track.name)
    )

        const diagnosticRotationsFaciales = source.tracks
  .filter(track => facialPattern.test(track.name))
  .map(track => {
    const taille = track.getValueSize()
    const nombre = track.times.length
    const milieu = Math.floor(nombre / 2)
    const extraire = index => Array.from(track.values.slice(index * taille, (index + 1) * taille))
    return {
      os: track.name,
      points: nombre,
      duree: track.times[nombre - 1],
      debut: extraire(0),
      milieu: extraire(milieu),
      fin: extraire(nombre - 1)
    }
  })

console.log('[IQ DIAGNOSTIC ROTATIONS FACIALES - JSON]')
console.log(JSON.stringify(diagnosticRotationsFaciales, null, 2))
const faceClip = source.clone()
    faceClip.name = 'IQ_Professeur_Visage'
    faceClip.tracks = source.tracks.filter(
      (track) => facialPattern.test(track.name)
    )

    return [bodyClip, faceClip]
  }, [animations])

  const { actions } = useAnimations(splitAnimations, group)

  const rapportBaseRef = useRef(null)

  const osFaciauxMesures = useMemo(() => {
    const os = []

    clonedScene.traverse(objet => {
      if (objet.isBone && /(Jaw|Lip|Tongue|Mouth)/i.test(objet.name)) {
        os.push(objet)
      }
    })

    return os
  }, [clonedScene])

  const mesuresMouvementRef = useRef(null)

  if (!mesuresMouvementRef.current) {
    const creerMesure = () => ({
      echantillons: 0,
      mouvementsDetectes: 0,
      sommeAngleRad: 0,
      mouvementMaxRad: 0
    })

    mesuresMouvementRef.current = {
      parole: creerMesure(),
      silence: creerMesure(),
      silenceReference: creerMesure(),
      precedentes: new Map(),
      parOs: new Map(),
      evenements: {
        debuts: 0,
        mots: 0,
        fins: 0
      },
      lectureActive: false,
      dernierePublication: 0
    }
  }
  useEffect(() => {
    console.log('=== DIAGNOSTIC IQ PROFESSEUR ===')
    console.log('Animations disponibles :', animations?.map(animation => animation.name))
    console.log('Nombre de pistes :', animations?.[0]?.tracks?.length)
    console.log('Noms des pistes :', animations?.[0]?.tracks?.map(track => track.name))
    console.log(
      'Pistes faciales dÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©tectÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©es :',
      splitAnimations
        .find(animation => animation.name === 'IQ_Professeur_Visage')
        ?.tracks.map(track => track.name)
    )
    console.log("=== IQ PISTES FACIALES ===")
    console.table(
      splitAnimations
        .find(animation => animation.name === "IQ_Professeur_Visage")
        ?.tracks.map(track => ({
          piste: track.name,
          points: track.times.length,
          duree: track.times[track.times.length - 1],
          type: track.ValueTypeName
        })) || []
    )
    const animationVisage = splitAnimations.find(
      animation => animation.name === 'IQ_Professeur_Visage'
    )

    console.log(
      'ECHANTILLONS DES MOUVEMENTS FACIAUX :',
      animationVisage?.tracks.map(track => ({
        piste: track.name,
        duree: animationVisage.duration,
        tailleValeur: track.getValueSize(),
        temps: Array.from(track.times.slice(0, 5)),
        rotations: Array.from(track.values.slice(0, 12))
      }))
    )
        console.log(
      'DONNEES FACIALES JSON :',
      JSON.stringify(
        animationVisage?.tracks.map(track => ({
          piste: track.name,
          duree: animationVisage.duration,
          temps: Array.from(track.times.slice(0, 5)),
          rotations: Array.from(track.values.slice(0, 12))
        })),
        null,
        2
      )
    )
    const osFaciaux = []

    clonedScene.traverse(objet => {
      if (/(Jaw|Lip|Tongue|Mouth)/i.test(objet.name)) {
        osFaciaux.push({
          nom: objet.name,
          type: objet.type,
          parent: objet.parent?.name,
          positionLocale: objet.position.toArray(),
          enfants: objet.children.map(enfant => enfant.name),
          quaternionInitial: objet.quaternion.toArray()
        })
      }
    })

    console.log('=== OS FACIAUX DU MODELE 3D ===', osFaciaux)
    const diagnosticOsFaciaux = []

    clonedScene.traverse(objet => {
      if (/Bip01[ _](MJaw|MBottomLip|MUpperLip|MTongue|LMouthBottom|RMouthBottom|REyeBlinkTop|LEyeBlinkTop|REyeBlinkBottom|LEyeBlinkBottom)/i.test(objet.name)) {
        diagnosticOsFaciaux.push({
          nom: objet.name,
          type: objet.type,
          parent: objet.parent?.name,
          positionLocale: objet.position.toArray(),
          enfants: objet.children.map(enfant => enfant.name),
          quaternionInitial: objet.quaternion.toArray(),
          rotationInitiale: {
            x: objet.rotation.x,
            y: objet.rotation.y,
            z: objet.rotation.z
          }
        })
      }
    })

    console.log('=== DIAGNOSTIC TYPES OS FACIAUX ===')
    console.table(diagnosticOsFaciaux.map(os => ({
      nom: os.nom,
      parent: os.parent,
      rotationX: os.rotationInitiale.x,
      rotationY: os.rotationInitiale.y,
      rotationZ: os.rotationInitiale.z,
      quaternion: os.quaternionInitial.join(', ')
    })))
    console.table(diagnosticOsFaciaux)

    // Analyse detaillee des rotations des six os des levres.
    const diagnosticRotationsDetaillees = animationVisage?.tracks
      .filter(track =>
        /(Bip01_MBottomLip|Bip01_MUpperLip|Bip01_LUpperlip|Bip01_RUpperlip|Bip01_LMouthBottom|Bip01_RMouthBottom)\.quaternion$/i.test(track.name)
      )
      .map(track => {
        const taille = track.getValueSize()
        const nombre = track.times.length

        if (taille !== 4 || nombre === 0) {
          return {
            os: track.name,
            erreur: "Piste quaternion invalide ou vide"
          }
        }

        const extraire = index =>
          Array.from(track.values.slice(index * taille, (index + 1) * taille))

        const premiereValeur = extraire(0)
        const reference = new Quaternion(...premiereValeur).normalize()

        const minimum = [Infinity, Infinity, Infinity, Infinity]
        const maximum = [-Infinity, -Infinity, -Infinity, -Infinity]

        let angleMaximum = 0
        let tempsAngleMaximum = 0
        let quaternionMaximum = premiereValeur
        let axeMaximum = [0, 0, 0]

        for (let index = 0; index < nombre; index++) {
          const valeurs = extraire(index)

          valeurs.forEach((valeur, composante) => {
            minimum[composante] = Math.min(minimum[composante], valeur)
            maximum[composante] = Math.max(maximum[composante], valeur)
          })

          const quaternion = new Quaternion(...valeurs).normalize()
          const angle = reference.angleTo(quaternion)

          if (angle > angleMaximum) {
            angleMaximum = angle
            tempsAngleMaximum = track.times[index]
            quaternionMaximum = valeurs

            const deltaRotation = reference.clone()
              .invert()
              .multiply(quaternion)
              .normalize()

            const axe = new Vector3(
              deltaRotation.x,
              deltaRotation.y,
              deltaRotation.z
            )

            if (axe.length() > 0.00000001) {
              axe.normalize()
            } else {
              axe.set(0, 0, 0)
            }

            axeMaximum = axe.toArray()
          }
        }

        return {
          os: track.name,
          nombreEchantillons: nombre,
          dureeSecondes: track.times[nombre - 1],
          quaternionRepos: premiereValeur,
          minimumComposantesQuaternion: minimum,
          maximumComposantesQuaternion: maximum,
          variationMaxDepuisReposDegres: Number(
            (angleMaximum * 180 / Math.PI).toFixed(5)
          ),
          tempsVariationMaxSecondes: Number(
            tempsAngleMaximum.toFixed(5)
          ),
          axeLocalVariationMax: axeMaximum,
          quaternionVariationMax: quaternionMaximum
        }
      })
    const rapportInitial = {
      animations: animations?.map(animation => animation.name) || [],
      nombrePistes: animations?.[0]?.tracks?.length || 0,
      dureeVisage: animationVisage?.duration ?? null,
      pistesFaciales: animationVisage?.tracks?.map(track => track.name) || [],
      donneesRotationsFaciales: animationVisage?.tracks?.map(track => {
        const taille = track.getValueSize()
        const nombre = track.times.length
        const milieu = Math.floor(nombre / 2)

        const extraire = index =>
          Array.from(
            track.values.slice(index * taille, (index + 1) * taille)
          )

        return {
          os: track.name,
          points: nombre,
          duree: track.times[nombre - 1],
          debut: extraire(0),
          milieu: extraire(milieu),
          fin: extraire(nombre - 1)
        }
      }) || [],
      analyseRotationsLevres: diagnosticRotationsDetaillees || [],
      osFaciaux: diagnosticOsFaciaux.map(os => ({
        nom: os.nom,
        type: os.type,
        parent: os.parent,
                positionLocale: os.positionLocale,
        enfants: os.enfants,
rotationInitiale: os.rotationInitiale,
        quaternionInitial: os.quaternionInitial
      }))
    }

    rapportBaseRef.current = rapportInitial
    onDiagnostic?.(rapportInitial)

    console.log('=== FIN DU DIAGNOSTIC ===')
  }, [animations, splitAnimations, onDiagnostic])

  // Chaque nouvelle lecture dÃƒÂ©marre un nouveau cycle de mesure.
  // Synchronisation des visemes avec les evenements vocaux.
  useEffect(() => {
    const type = evenementParole?.type
    if (!type) return

    const synchronisation = synchronisationVisemesRef.current

    if (type === 'start') {
      synchronisation.visemes = []
      synchronisation.elapsed = 0
      synchronisation.controlled = false
      synchronisation.release = false
      ouvertureMachoireRef.current = 0

      if (machoireBone) {
        machoireBone.quaternion.copy(machoireRepos)
      }
    }

    if (type === 'word') {
      const visemes = Array.isArray(evenementParole.visemes)
        ? evenementParole.visemes
        : []

      synchronisation.visemes = visemes
      synchronisation.elapsed = 0
      synchronisation.controlled = visemes.length > 0
      synchronisation.release = false
    }

    if (type === 'end') {
      synchronisation.release = synchronisation.controlled
    }
  }, [evenementParole, machoireBone, machoireRepos])

  useEffect(() => {
    const type = evenementParole?.type
    if (!type) return

    const mesures = mesuresMouvementRef.current

    const creerMesure = () => ({
      echantillons: 0,
      mouvementsDetectes: 0,
      sommeAngleRad: 0,
      mouvementMaxRad: 0
    })

    if (type === 'start') {
      if (!mesures.lectureActive) {
        mesures.evenements.debuts += 1
        mesures.lectureActive = true

        // Le silence prÃƒÂ©cÃƒÂ©dent devient la rÃƒÂ©fÃƒÂ©rence de comparaison.
        mesures.silenceReference = { ...mesures.silence }

        // RÃƒÂ©initialisation des mesures pour cette nouvelle lecture.
        mesures.parole = creerMesure()
        mesures.silence = creerMesure()

        mesures.parOs.forEach(os => {
          os.silenceReference = { ...os.silence }
          os.parole = creerMesure()
          os.silence = creerMesure()
        })

        mesures.dernierePublication = 0
      }
    } else if (type === 'word') {
      if (mesures.lectureActive) {
        mesures.evenements.mots += 1
      }
    } else if (type === 'end') {
      if (mesures.lectureActive) {
        mesures.evenements.fins += 1
        mesures.lectureActive = false
      }
    }
  }, [evenementParole])

  // Mesure continue des rotations rÃƒÂ©elles des os du visage.
  useFrame((state, delta) => {
    // Mouvement progressif de la machoire selon les visemes.
    const synchronisation = synchronisationVisemesRef.current

    if (machoireBone && synchronisation.controlled) {
      synchronisation.elapsed += delta

      const amplitudes = {
        FERME: 0.008,
        LABIODENTAL: 0.025,
        NASAL: 0.075,
        O: 0.17,
        OU: 0.12,
        U: 0.085,
        A: 0.22,
        E: 0.10,
        I: 0.045,
        NEUTRE: 0.035
      }

      let ouvertureCible = 0

      if (!synchronisation.release) {
        const dureeViseme = 0.065
        const index = Math.floor(
          synchronisation.elapsed / dureeViseme
        )

        if (index < synchronisation.visemes.length) {
          const viseme = synchronisation.visemes[index]?.viseme
          ouvertureCible = amplitudes[viseme] ?? 0.035
        }
      }

      ouvertureMachoireRef.current +=
        (ouvertureCible - ouvertureMachoireRef.current) *
        Math.min(1, delta * 16)

      deltaMachoireRef.current.setFromAxisAngle(
        axeMachoire,
        ouvertureMachoireRef.current
      )

      machoireBone.quaternion
        .copy(machoireRepos)
        .multiply(deltaMachoireRef.current)

      if (
        synchronisation.release &&
        ouvertureMachoireRef.current < 0.0015
      ) {
        synchronisation.controlled = false
        synchronisation.release = false
        synchronisation.visemes = []
        ouvertureMachoireRef.current = 0
        machoireBone.quaternion.copy(machoireRepos)
      }
    }

    // IQ : animation progressive des levres.
    const valeursLevres = valeursLevresRef.current

    const amplitudesLevres = {
      FERME: 0.001,
      LABIODENTAL: 0.003,
      NASAL: 0.004,
      O: 0.014,
      OU: 0.012,
      U: 0.009,
      A: 0.018,
      E: 0.009,
      I: 0.007,
      NEUTRE: 0.004
    }

    const animationLevresActive =
      synchronisation.controlled ||
      synchronisation.release ||
      osLevres.some(os =>
        Math.abs(valeursLevres[os.nom] || 0) > 0.00005
      )

    if (animationLevresActive) {
      let intensiteViseme = 0

      if (synchronisation.controlled && !synchronisation.release) {
        const indexViseme = Math.floor(
          synchronisation.elapsed / 0.065
        )

        const viseme = synchronisation.visemes[indexViseme]?.viseme
        intensiteViseme = amplitudesLevres[viseme] ?? 0.004
      }

      osLevres.forEach(os => {
        const valeurActuelle = valeursLevres[os.nom] || 0
        const valeurCible = intensiteViseme * os.gain

        const nouvelleValeur =
          valeurActuelle +
          (valeurCible - valeurActuelle) *
          Math.min(1, delta * 12)

        if (Math.abs(nouvelleValeur) < 0.00005) {
          valeursLevres[os.nom] = 0
          os.bone.quaternion.copy(os.repos)
          return
        }

        valeursLevres[os.nom] = nouvelleValeur

        os.rotation.setFromAxisAngle(os.axe, nouvelleValeur)

        os.bone.quaternion
          .copy(os.repos)
          .multiply(os.rotation)
      })
    }
// IQ : test temporaire des axes de rotation des paupieres.
    // Chaque os est teste seul pour ne pas perturber les autres.
    const testPaupieres = testPaupieresRef.current

    if (professeurParle) {
      osPaupieres.forEach(os => {
        os.bone.quaternion.copy(os.repos)
      })

      testPaupieres.elapsed = 0
      testPaupieres.phase = -1
      testPaupieres.termine = false
    } else if (!testPaupieres.termine && osPaupieres.length === 4) {
      const dureePhase = 0.45
      const nombrePhases = osPaupieres.length * 6
      const dureeTotale = nombrePhases * dureePhase

      testPaupieres.elapsed += delta

      if (testPaupieres.elapsed >= dureeTotale) {
        osPaupieres.forEach(os => {
          os.bone.quaternion.copy(os.repos)
        })

        testPaupieres.termine = true
        console.log('[IQ PAUPIERES] Fin du test temporaire.')
      } else {
        const phase = Math.floor(
          testPaupieres.elapsed / dureePhase
        )

        const indexOs = Math.floor(phase / 6)
        const candidat = phase % 6
        const indexAxe = Math.floor(candidat / 2)
        const signe = candidat % 2 === 0 ? 1 : -1

        const progression =
          (testPaupieres.elapsed % dureePhase) / dureePhase

        const intensite = Math.sin(progression * Math.PI) * 0.22

        osPaupieres.forEach((os, index) => {
          if (index !== indexOs) {
            os.bone.quaternion.copy(os.repos)
            return
          }

          os.rotation.setFromAxisAngle(
            axesTestPaupieres[indexAxe],
            signe * intensite
          )

          os.bone.quaternion
            .copy(os.repos)
            .multiply(os.rotation)
        })

        if (phase !== testPaupieres.phase) {
          console.log('[IQ PAUPIERES] Essai :', {
            os: osPaupieres[indexOs].nom,
            axe: ['X', 'Y', 'Z'][indexAxe],
            sens: signe > 0 ? 'positif' : 'negatif'
          })

          testPaupieres.phase = phase
        }
      }
    }
    if (osFaciauxMesures.length === 0) return

    const mesures = mesuresMouvementRef.current
    const seuilRad = 0.0005
    const phase = professeurParle ? 'parole' : 'silence'
    const mesure = mesures[phase]

    const creerMesure = () => ({
      echantillons: 0,
      mouvementsDetectes: 0,
      sommeAngleRad: 0,
      mouvementMaxRad: 0
    })

    osFaciauxMesures.forEach(os => {
      const precedent = mesures.precedentes.get(os.uuid)

      if (!mesures.parOs.has(os.uuid)) {
        mesures.parOs.set(os.uuid, {
          nom: os.name,
          parole: creerMesure(),
          silence: creerMesure(),
          silenceReference: creerMesure()
        })
      }

      const statistiqueOs = mesures.parOs.get(os.uuid)
      const statistiquePhase = statistiqueOs[phase]

      if (precedent) {
        const angle = precedent.angleTo(os.quaternion)

        mesure.echantillons += 1
        mesure.sommeAngleRad += angle

        statistiquePhase.echantillons += 1
        statistiquePhase.sommeAngleRad += angle

        if (angle > seuilRad) {
          mesure.mouvementsDetectes += 1
          statistiquePhase.mouvementsDetectes += 1
        }

        mesure.mouvementMaxRad = Math.max(
          mesure.mouvementMaxRad,
          angle
        )

        statistiquePhase.mouvementMaxRad = Math.max(
          statistiquePhase.mouvementMaxRad,
          angle
        )

        precedent.copy(os.quaternion)
      } else {
        mesures.precedentes.set(os.uuid, os.quaternion.clone())
      }
    })

    // Publication du diagnostic une fois par seconde.
    const temps = state.clock.elapsedTime

    if (temps - mesures.dernierePublication < 1) return

    mesures.dernierePublication = temps

    const convertirMesure = valeur => ({
      echantillons: valeur.echantillons,
      mouvementsDetectes: valeur.mouvementsDetectes,
      tauxMouvementPct: valeur.echantillons
        ? Number(
            (valeur.mouvementsDetectes / valeur.echantillons * 100).toFixed(2)
          )
        : 0,
      mouvementMoyenDegres: valeur.echantillons
        ? Number(
            (valeur.sommeAngleRad / valeur.echantillons * 180 / Math.PI).toFixed(5)
          )
        : 0,
      mouvementMaxDegres: Number(
        (valeur.mouvementMaxRad * 180 / Math.PI).toFixed(5)
      )
    })

    const evaluerOs = (parole, silence) => {
      const difference = parole.tauxMouvementPct - silence.tauxMouvementPct

      if (parole.echantillons === 0 || silence.echantillons === 0) {
        return "donnees_insuffisantes"
      }

      if (
        difference >= 3 &&
        parole.tauxMouvementPct >= silence.tauxMouvementPct * 1.25
      ) {
        return "plus_actif_pendant_parole"
      }

      if (
        difference <= -3 &&
        silence.tauxMouvementPct >= parole.tauxMouvementPct * 1.25
      ) {
        return "plus_actif_pendant_silence"
      }

      return "difference_non_concluante"
    }

    const statistiquesOs = Array.from(mesures.parOs.values()).map(os => {
      const parole = convertirMesure(os.parole)
      const silence = convertirMesure(os.silenceReference)

      return {
        nom: os.nom,
        parole,
        silence,
        evaluation: evaluerOs(parole, silence),
        immobile:
          parole.mouvementsDetectes === 0 &&
          silence.mouvementsDetectes === 0
      }
    })

    const machoire = statistiquesOs.find(os => os.nom === 'Bip01_MJaw')

    const levresActives = statistiquesOs.filter(os =>
      /(Lip|Mouth)/i.test(os.nom) &&
      os.evaluation === "plus_actif_pendant_parole"
    )

    const machoireActive =
      machoire?.evaluation === "plus_actif_pendant_parole"

    let evaluationGlobale = "donnees_insuffisantes"

    if (machoireActive && levresActives.length > 0) {
      evaluationGlobale = "activite_machoire_et_levres_plus_forte_pendant_parole"
    } else if (machoireActive || levresActives.length > 0) {
      evaluationGlobale = "activite_faciale_partiellement_associee_a_la_parole"
    } else if (statistiquesOs.some(os =>
      os.parole.mouvementsDetectes > 0
    )) {
      evaluationGlobale = "mouvement_detecte_sans_difference_nette"
    }

    onDiagnostic?.({
      ...(rapportBaseRef.current || {}),
      evenementsVocaux: { ...mesures.evenements },
      testPaupieres: {
        nombreOsDetectes: osPaupieres.length,
        nomsOs: osPaupieres.map(os => os.nom),
        tempsEcoule: Number(testPaupieresRef.current.elapsed.toFixed(2)),
        phase: testPaupieresRef.current.phase,
        termine: testPaupieresRef.current.termine,
        professeurParle
      },
      mouvementTempsReel: {
        seuilDetectionDegres: Number(
          (seuilRad * 180 / Math.PI).toFixed(5)
        ),
        nombreOsDetectes: osFaciauxMesures.length,
        parole: convertirMesure(mesures.parole),
        silence: convertirMesure(mesures.silenceReference),
        silenceDepuisFin: convertirMesure(mesures.silence),
        os: statistiquesOs,
        osImmobiles: statistiquesOs
          .filter(os => os.immobile)
          .map(os => os.nom),
        evaluationGlobale
      }
    })
  })

  // Animation du corps : gestes pendant le cours ou la parole.

  // Animation du corps : gestes pendant le cours ou la parole.
  useEffect(() => {
    const action = actions.IQ_Professeur_Corps
    if (!action) return

    if (coursDemarre || professeurParle) {
      action.reset()
      action.fadeIn(0.35)
      action.play()
    } else {
      action.fadeOut(0.25)
    }

    return () => {
      action.fadeOut(0.15)
    }
  }, [actions, coursDemarre, professeurParle])

  // Animation du visage pendant la lecture vocale.
  useEffect(() => {
    const action = actions.IQ_Professeur_Visage

    if (!action) {
      console.warn('IQ Professeur : animation faciale introuvable.')
      return
    }

    const possedeVisemes =
      evenementParole?.type === 'word' &&
      Array.isArray(evenementParole.visemes) &&
      evenementParole.visemes.length > 0

    if (professeurParle && !possedeVisemes) {
      action.reset()
      action.fadeIn(0.2)
      action.play()
      console.log('IQ Professeur : animation faciale de secours dÃ©marrÃ©e.')
    } else {
      action.fadeOut(0.2)
    }

    return () => {
      action.fadeOut(0.15)
    }
  }, [actions, professeurParle, evenementParole])

  return (
    <group ref={group} position={[1.25, -0.06, -0.15]} scale={1.15}>
      <primitive object={clonedScene} />
    </group>
  )
}
function ClassroomScene({ coursDemarre, professeurParle, dureeParole, evenementParole, matiere, lecon, contenuTableau, onDiagnostic }) {
  const ecritureEnCours = professeurParle && evenementParole?.type === 'word'
  const debutLecture = professeurParle && evenementParole?.type === 'start'

  const positionLecture = Number(evenementParole?.charIndex || 0)

  const texteProgressif = ecritureEnCours
    ? contenuTableau.slice(0, Math.min(contenuTableau.length, positionLecture + 22))
    : debutLecture
      ? ''
      : contenuTableau

  // DÃƒÂ©coupage automatique du cours en lignes adaptÃƒÂ©es au tableau
  const lignesCours = texteProgressif.split(/\s+/).reduce((lignes, mot) => {
    const derniereLigne = lignes[lignes.length - 1]

    if (!derniereLigne || `${derniereLigne} ${mot}`.length > 42) {
      lignes.push(mot)
    } else {
      lignes[lignes.length - 1] = `${derniereLigne} ${mot}`
    }

    return lignes
  }, [])

  // Le tableau conserve les six derniÃƒÂ¨res lignes visibles
  const textePrincipal = lignesCours.slice(-6).join('\n')

  const texteARetenir = contenuTableau
    ? contenuTableau.slice(0, 90)
    : 'Les notions importantes apparaitront ici.'

  return (
    <>
      <color attach="background" args={['#eaf1f8']} />

      {/* Eclairage general */}
      <ambientLight intensity={1.15} />
      <directionalLight
        position={[3, 7, 5]}
        intensity={1.65}
        castShadow
      />
      <pointLight position={[-3, 3.5, 1]} intensity={0.35} color="#d9edff" />

      {/* Sol de la salle */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.04, 0]}
        receiveShadow
      >
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#d6e0eb" roughness={0.82} />
      </mesh>

      {/* Joints decoratifs du sol */}
      {[-3, -1, 1, 3].map((x) => (
        <mesh key={`sol-x-${x}`} position={[x, -0.025, 0]}>
          <boxGeometry args={[0.012, 0.012, 9]} />
          <meshStandardMaterial color="#c4d1df" />
        </mesh>
      ))}

      {[-3, -1, 1, 3].map((z) => (
        <mesh key={`sol-z-${z}`} position={[0, -0.025, z]}>
          <boxGeometry args={[11, 0.012, 0.012]} />
          <meshStandardMaterial color="#c4d1df" />
        </mesh>
      ))}

      {/* Mur principal */}
      <mesh position={[0, 2.4, -3.1]}>
        <boxGeometry args={[9, 4.8, 0.16]} />
        <meshStandardMaterial color="#e7eef7" roughness={0.92} />
      </mesh>

      {/* Bandeau superieur du mur */}
      <mesh position={[0, 4.55, -2.99]}>
        <boxGeometry args={[8.85, 0.12, 0.08]} />
        <meshStandardMaterial color="#b8cce0" roughness={0.7} />
      </mesh>

      {/* Plinthe murale */}
      <mesh position={[0, 0.12, -2.98]}>
        <boxGeometry args={[8.85, 0.22, 0.08]} />
        <meshStandardMaterial color="#b7c8da" roughness={0.75} />
      </mesh>

      {/* Panneaux muraux lateraux */}
      {[-4.15, 4.15].map((x) => (
        <mesh key={`panneau-${x}`} position={[x, 2.35, -2.99]}>
          <boxGeometry args={[0.34, 3.9, 0.055]} />
          <meshStandardMaterial color="#d1dfed" roughness={0.8} />
        </mesh>
      ))}

      {/* Cadre exterieur du tableau numerique */}
      <mesh position={[-1.1, 2.05, -2.88]}>
        <boxGeometry args={[4.72, 2.48, 0.14]} />
        <meshStandardMaterial color="#31536e" roughness={0.48} metalness={0.22} />
      </mesh>

      {/* Surface du tableau */}
      <mesh position={[-1.1, 2.05, -2.795]}>
        <boxGeometry args={[4.5, 2.25, 0.035]} />
        <meshStandardMaterial
          color="#173c46"
          roughness={0.55}
          metalness={0.12}
        />
      </mesh>

      {/* Bande lumineuse superieure */}
      <mesh position={[-1.1, 3.15, -2.77]}>
        <boxGeometry args={[4.15, 0.025, 0.012]} />
        <meshStandardMaterial
          color="#72d5d0"
          emissive="#247d80"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Tableau pedagogique IQ Education : textes 3D */}

      {/* Bandeau lumineux */}
      <mesh position={[-1.1, 3.15, -2.765]}>
        <boxGeometry args={[4.15, 0.025, 0.012]} />
        <meshStandardMaterial
          color="#72d5d0"
          emissive="#247d80"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* En-tete */}
      <Text
        position={[-3.02, 2.96, -2.69]}
        fontSize={0.105}
        color="#72d5d0"
        anchorX="left"
        anchorY="middle"
      >
        IQ EDUCATION - COURS
      </Text>

      {/* Matiere dynamique */}
      <Text
        position={[-3.02, 2.72, -2.69]}
        fontSize={0.13}
        color="#e5f4ef"
        anchorX="left"
        anchorY="middle"
        maxWidth={2.25}
      >
        {matiere || "Matiere"}
      </Text>

      {/* Titre dynamique de la lecon */}
      <Text
        position={[-3.02, 2.42, -2.69]}
        fontSize={0.16}
        color="#ffffff"
        anchorX="left"
        anchorY="middle"
        maxWidth={2.25}
      >
        {lecon || "Titre de la lecon"}
      </Text>

      {/* Separateur */}
      <mesh position={[-1.85, 2.23, -2.765]}>
        <boxGeometry args={[2.3, 0.012, 0.012]} />
        <meshStandardMaterial color="#72d5d0" />
      </mesh>

      {/* Zone principale du cours dynamique */}
      <Text
        position={[-3.02, 2.02, -2.69]}
        fontSize={0.105}
        color="#d9f0e9"
        anchorX="left"
        anchorY="middle"
      >
        COURS EN DIRECT
      </Text>

      <Text
        position={[-3.02, 1.78, -2.69]}
        fontSize={0.082}
        lineHeight={1.35}
        color="#ffffff"
        anchorX="left"
        anchorY="top"
        maxWidth={2.3}
      >
        {textePrincipal || 'Pose une question a IQ Professeur pour afficher le cours.'}
      </Text>

      {/* Panneau A retenir */}
      <mesh position={[-0.05, 2.25, -2.765]}>
        <boxGeometry args={[1.42, 1.42, 0.018]} />
        <meshStandardMaterial
          color="#20515b"
          roughness={0.55}
        />
      </mesh>

      <Text
        position={[-0.05, 2.78, -2.69]}
        fontSize={0.12}
        color="#72d5d0"
        anchorX="center"
        anchorY="middle"
      >
        A RETENIR
      </Text>

      <mesh position={[-0.05, 2.63, -2.69]}>
        <boxGeometry args={[0.95, 0.012, 0.01]} />
        <meshStandardMaterial color="#72d5d0" />
      </mesh>

      <Text
        position={[-0.05, 2.28, -2.68]}
        fontSize={0.078}
        lineHeight={1.3}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        maxWidth={1.12}
      >
        {texteARetenir}
      </Text>

      {/* Repere lumineux */}
      <mesh position={[-0.05, 1.55, -2.72]}>
        <sphereGeometry args={[0.045, 12, 8]} />
        <meshStandardMaterial
          color="#72d5d0"
          emissive="#72d5d0"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Support inferieur du tableau */}
      <mesh position={[-1.1, 0.79, -2.78]}>
        <boxGeometry args={[4.65, 0.075, 0.2]} />
        <meshStandardMaterial color="#9aafc1" metalness={0.25} roughness={0.55} />
      </mesh>

      {/* Estrade du professeur */}
      <mesh position={[0.8, 0.1, -1.5]}>
        <boxGeometry args={[3.6, 0.2, 1.2]} />
        <meshStandardMaterial color="#9aafc1" roughness={0.72} />
      </mesh>

      {/* Facade de l'estrade */}
      <mesh position={[0.8, 0.095, -0.89]}>
        <boxGeometry args={[3.48, 0.12, 0.025]} />
        <meshStandardMaterial color="#6e879f" roughness={0.7} />
      </mesh>

      {/* Professeur : composant et animations conserves */}
      <Suspense fallback={null}>
        <AnimatedProfessor
          coursDemarre={coursDemarre}
          professeurParle={professeurParle}
          dureeParole={dureeParole}
          evenementParole={evenementParole}
          onDiagnostic={onDiagnostic}
        />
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
  const [matiere, setMatiere] = useState('MathÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©matiques')
  const [coursDemarre, setCoursDemarre] = useState(false)
  const [professeurParle, setProfesseurParle] = useState(false)
  const [dureeParole, setDureeParole] = useState(0)
  const [evenementParole, setEvenementParole] = useState(null)

  const [lecon, setLecon] = useState('Les bases du cours')
  const [contenuTableau, setContenuTableau] = useState('')
  const [diagnostic, setDiagnostic] = useState(null)
  const [diagnosticCopie, setDiagnosticCopie] = useState(false)

  const publierDiagnostic = useCallback((rapport) => {
    setDiagnostic(rapport)
  }, [])

  const recevoirReponseTableau = useCallback((texte) => {
    setContenuTableau(String(texte || '').trim())
  }, [])

  const gererEtatVocal = useCallback((parle, duree = 0, evenement = null) => {
    setProfesseurParle(parle)
    setDureeParole(duree)

    if (evenement) {
      setEvenementParole(evenement)
    }
  }, [])

  return (
    <section className="iq-virtual-classroom">
      <header className="iq-vc-header">
        <div>
          <span className="tag">IQ PROFESSEUR 3D</span>
          <h2>Ta salle de classe virtuelle</h2>
          <p>
            Apprends avec un professeur virtuel dans un environnement
            pÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©dagogique en trois dimensions.
          </p>
        </div>

        <span className="iq-vc-status">
          <span />
          DÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©monstration locale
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
            <ClassroomScene coursDemarre={coursDemarre} professeurParle={professeurParle} dureeParole={dureeParole} evenementParole={evenementParole} matiere={matiere} lecon={lecon} contenuTableau={contenuTableau} onDiagnostic={publierDiagnostic} />
          </Canvas>

          
          <details style={{
            position: 'fixed',
            right: '14px',
            bottom: '14px',
            zIndex: 1000,
            width: 'min(420px, 90vw)',
            maxHeight: '45vh',
            overflow: 'auto',
            padding: '10px',
            borderRadius: '10px',
            background: 'rgba(12, 28, 43, 0.96)',
            color: '#ffffff',
            fontSize: '12px',
            boxShadow: '0 4px 18px rgba(0,0,0,0.3)'
          }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
              DIAGNOSTIC IQ PROFESSEUR ? {diagnostic ? 'Donn?es disponibles' : 'Chargement...'}
            </summary>
            {diagnostic ? (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(JSON.stringify(diagnostic, null, 2))
                      setDiagnosticCopie(true)
                    } catch (erreur) {
                      console.error('Erreur de copie :', erreur)
                      alert('La copie automatique a echoue. Verifie les autorisations du navigateur.')
                    }
                  }}
                  style={{ width: '100%', padding: '9px', margin: '10px 0', border: 'none', borderRadius: '7px', background: '#16845b', color: 'white', fontWeight: 700, cursor: 'pointer' }}
                >
                  {diagnosticCopie ? 'Diagnostic copie !' : 'Copier le diagnostic'}
                </button>
                <pre style={{
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  marginTop: '10px'
                }}>
                  {JSON.stringify(diagnostic, null, 2)}
                </pre>
              </>
            ) : (
              <p>En attente du chargement du mod?le 3D...</p>
            )}
          </details>

          <div className="iq-vc-avatar-label">
            <span className="iq-vc-avatar-dot" />
            Professeur virtuel ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Avatar provisoire
          </div>
        </div>

        <aside className="iq-vc-panel">
          <div className="iq-vc-panel-title">
            <span className="tag">ESPACE DU COURS</span>
            <h3>PrÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©parer une leÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â§on</h3>
            <p>Configure la dÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©monstration de ton cours.</p>
          </div>

          <label htmlFor="iq-vc-subject">MatiÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¨re</label>
          <select
            id="iq-vc-subject"
            value={matiere}
            onChange={(event) => setMatiere(event.target.value)}
          >
            <option>MathÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©matiques</option>
            <option>Physique</option>
            <option>Chimie</option>
            <option>Informatique</option>
            <option>Biologie</option>
            <option>Histoire</option>
            <option>GÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©ographie</option>
          </select>

          <label htmlFor="iq-vc-lesson">Titre de la leÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â§on</label>
          <input
            id="iq-vc-lesson"
            value={lecon}
            onChange={(event) => setLecon(event.target.value)}
            maxLength={100}
            placeholder="Exemple : Les ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©quations"
          />

          <div className="iq-vc-lesson-card">
            <span>TABLEAU DU PROFESSEUR</span>
            <strong>{matiere}</strong>
            <p>{lecon || 'Aucun titre renseignÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©'}</p>
          </div>

          <button
            type="button"
            className="iq-vc-start"
            onClick={() => setCoursDemarre(!coursDemarre)}
          >
            {coursDemarre ? 'Terminer la dÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©monstration' : 'Lancer la dÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©monstration'}
          </button>

          <div className="iq-vc-status-message">
            <span className={coursDemarre ? 'active' : ''} />
            {coursDemarre
              ? 'DÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©monstration lancÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©e. La salle 3D est prÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Âªte.'
              : 'En attente du dÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©marrage du cours.'}
          </div>

          <p className="iq-vc-disclaimer">
            Version de construction : le professeur 3D est un avatar
            provisoire. La voix IA, les explications automatiques et
            lÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©criture intelligente au tableau seront intÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©grÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©es dans
            les prochaines ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â©tapes.
          </p>
        </aside>
      </div>

      <AIProfessorPanel
        matiere={matiere}
        lecon={lecon}
        onSpeakingChange={gererEtatVocal}
        onAnswer={recevoirReponseTableau}
      />
    </section>
  )
}






