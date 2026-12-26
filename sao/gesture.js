// Convert normalized landmarks to the mirrored, cropped video viewport.
export function fingertip(lm, vw, vh, w, h) {
  const scale = Math.max(w/vw,h/vh)
  const distance = (a,b) => Math.hypot((lm[a].x-lm[b].x)*vw,(lm[a].y-lm[b].y)*vh)
  if (distance(8,0) < distance(6,0)*1.12 || distance(8,5) < distance(6,5)*1.45) return null
  return {x:w/2+(.5-lm[8].x)*vw*scale,y:h/2+(lm[8].y-.5)*vh*scale}
}

export function swipeDetector() {
  let history = []
  return (point,time,height,fromBottom=false) => {
    if (!point || time-history.at(-1)?.time > 180) history = []
    if (!point) return
    history = history.filter(p=>time-p.time < 520)
    history.push({...point,time})
    if (history.length<3) return
    for (const p of history) {
      if (fromBottom && p.y < .8*height) continue
      const dy = point.y-p.y
      if (time-p.time>=80 && Math.abs(dy)>height*.18 && Math.abs(point.x-p.x)<Math.abs(dy)*.8) {
        history = []
        return Math.sign(dy)
      }
    }
  }
}

// Use a palm-relative threshold so the gesture works at different distances.
export function handPose(lm, vw, vh, w, h, wasClosed) {
  const dist = (a,b) => Math.hypot((lm[a].x-lm[b].x)*vw, (lm[a].y-lm[b].y)*vh)
  const palm = Math.max(dist(5,17),dist(0,9))
  const closed = palm>0 && dist(4,8)<palm*(wasClosed ? .48 : .29)
  const scale = Math.max(w/vw,h/vh)
  const center = {x:w/2+(.5-(lm[4].x+lm[8].x)/2)*vw*scale,
                  y:h/2+((lm[4].y+lm[8].y)/2-.5)*vh*scale}
  const tip=fingertip(lm,vw,vh,w,h)
  const extended=i=>dist(i,0)>dist(i-2,0)*1.1 && dist(i,i-3)>dist(i-2,i-3)*1.4
  // A relaxed thumb is fine. Exclude an open palm and any active pinch.
  const two=tip && !closed && extended(12) && !extended(16) && !extended(20)
  const scrollPoint=two ? {
    x:w/2+(.5-(lm[8].x+lm[12].x)/2)*vw*scale,
    y:h/2+((lm[8].y+lm[12].y)/2-.5)*vh*scale
  } : null
  return {closed,center,tip,scrollPoint}
}
