import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { LatLng } from '../services/types'

type ThreeMapViewProps = {
  points: LatLng[]
}

type Vec2Point = { x: number; y: number }

function projectRoute(points: LatLng[]): { projected: Vec2Point[]; center: Vec2Point; extent: number } {
  if (points.length === 0) {
    return { projected: [], center: { x: 0, y: 0 }, extent: 1 }
  }
  const lats = points.map((p) => p.lat)
  const lngs = points.map((p) => p.lng)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)

  const centerLat = (minLat + maxLat) / 2
  const centerLng = (minLng + maxLng) / 2
  const cosLat = Math.max(Math.cos((centerLat * Math.PI) / 180), 0.1)
  const metersPerDegLat = 111320
  const metersPerDegLng = 111320 * cosLat

  const metricPoints = points.map((p) => ({
    x: (p.lng - centerLng) * metersPerDegLng,
    y: (p.lat - centerLat) * metersPerDegLat,
  }))

  const maxX = Math.max(...metricPoints.map((p) => Math.abs(p.x)), 1)
  const maxY = Math.max(...metricPoints.map((p) => Math.abs(p.y)), 1)
  const extent = Math.max(maxX, maxY)
  const scale = 9 / extent

  const projected = metricPoints.map((p) => ({ x: p.x * scale, y: p.y * scale }))
  return { projected, center: { x: 0, y: 0 }, extent: extent * scale }
}

export function ThreeMapView({ points }: ThreeMapViewProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const mapGroupRef = useRef<THREE.Group | null>(null)
  const routeRef = useRef<THREE.Line | null>(null)
  const drawCountRef = useRef(0)
  const cameraTargetPositionRef = useRef(new THREE.Vector3(0, 15, 22))
  const cameraLookAtRef = useRef(new THREE.Vector3(0, 0, 0))
  const cameraLookAtTargetRef = useRef(new THREE.Vector3(0, 0, 0))

  useEffect(() => {
    if (!mountRef.current) return

    const container = mountRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#DDF4E7')

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 500)
    camera.position.set(0, 16, 22)
    camera.lookAt(0, 0, 0)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    const mapGroup = new THREE.Group()
    mapGroupRef.current = mapGroup
    scene.add(mapGroup)

    const planeGeometry = new THREE.PlaneGeometry(36, 26, 32, 24)
    const planeMaterial = new THREE.MeshStandardMaterial({
      color: '#67C090',
      roughness: 0.62,
      metalness: 0.06,
      transparent: true,
      opacity: 0.9,
      wireframe: true,
    })
    const plane = new THREE.Mesh(planeGeometry, planeMaterial)
    plane.rotation.x = -Math.PI / 2
    mapGroup.add(plane)

    const ambientLight = new THREE.AmbientLight('#DDF4E7', 1.35)
    const pointLight = new THREE.PointLight('#26667F', 1.3, 120)
    pointLight.position.set(0, 20, 12)
    const fillLight = new THREE.PointLight('#124170', 0.45, 100)
    fillLight.position.set(-12, 10, -8)
    scene.add(ambientLight, pointLight, fillLight)

    let rafId = 0
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (routeRef.current) {
        const routeGeom = routeRef.current.geometry as THREE.BufferGeometry
        const position = routeGeom.getAttribute('position')
        if (position && drawCountRef.current < position.count) {
          drawCountRef.current = Math.min(drawCountRef.current + 1.5, position.count)
          routeGeom.setDrawRange(0, drawCountRef.current)
        }
      }

      camera.position.lerp(cameraTargetPositionRef.current, 0.06)
      cameraLookAtRef.current.lerp(cameraLookAtTargetRef.current, 0.08)
      camera.lookAt(cameraLookAtRef.current)
      renderer.render(scene, camera)
    }
    animate()

    const handleResize = () => {
      const newWidth = container.clientWidth
      const newHeight = container.clientHeight
      camera.aspect = newWidth / newHeight
      camera.updateProjectionMatrix()
      renderer.setSize(newWidth, newHeight)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      window.cancelAnimationFrame(rafId)
      scene.clear()
      renderer.dispose()
      container.removeChild(renderer.domElement)
      cameraRef.current = null
    }
  }, [])

  useEffect(() => {
    const mapGroup = mapGroupRef.current
    if (!mapGroup) return

    const staleNodes = mapGroup.children.filter((node) => node.userData.dynamic)
    staleNodes.forEach((node) => {
      mapGroup.remove(node)
      if ((node as THREE.Mesh).geometry) {
        ;((node as THREE.Mesh).geometry as THREE.BufferGeometry).dispose()
      }
      if ((node as THREE.Mesh).material) {
        const material = (node as THREE.Mesh).material
        if (Array.isArray(material)) {
          material.forEach((entry) => entry.dispose())
        } else {
          material.dispose()
        }
      }
    })

    routeRef.current = null

    if (points.length < 2) return

    const { projected, center, extent } = projectRoute(points)
    const linePoints = projected.map((p) => new THREE.Vector3(p.x, 0.3, p.y))
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(linePoints)
    lineGeometry.setDrawRange(0, 0)
    const lineMaterial = new THREE.LineBasicMaterial({ color: '#124170' })
    const line = new THREE.Line(lineGeometry, lineMaterial)
    line.userData.dynamic = true
    mapGroup.add(line)
    routeRef.current = line
    drawCountRef.current = 0

    const markerGeometry = new THREE.SphereGeometry(0.52, 20, 20)
    const pickupMaterial = new THREE.MeshStandardMaterial({ color: '#67C090', emissive: '#67C090', emissiveIntensity: 1.5 })
    const dropMaterial = new THREE.MeshStandardMaterial({ color: '#26667F', emissive: '#124170', emissiveIntensity: 1.4 })

    const pickupPoint = projected[0]
    const dropPoint = projected[projected.length - 1]

    const pickupMarker = new THREE.Mesh(markerGeometry, pickupMaterial)
    pickupMarker.position.set(pickupPoint.x, 0.5, pickupPoint.y)
    pickupMarker.userData.dynamic = true
    mapGroup.add(pickupMarker)

    const dropMarker = new THREE.Mesh(markerGeometry, dropMaterial)
    dropMarker.position.set(dropPoint.x, 0.5, dropPoint.y)
    dropMarker.userData.dynamic = true
    mapGroup.add(dropMarker)

    const camera = cameraRef.current
    const cameraZ = Math.max(14, extent * 2 + 8)
    const cameraY = Math.max(10, extent * 1.2 + 8)
    cameraTargetPositionRef.current = new THREE.Vector3(center.x, cameraY, cameraZ)
    cameraLookAtTargetRef.current = new THREE.Vector3(center.x, 0, center.y)
    if (camera && cameraLookAtRef.current.lengthSq() === 0) {
      cameraLookAtRef.current = cameraLookAtTargetRef.current.clone()
      camera.lookAt(cameraLookAtRef.current)
    }
  }, [points])

  return <div className="map-panel glass" ref={mountRef} />
}
