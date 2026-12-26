import {setBackend} from '@tensorflow/tfjs'
import {BasicPitch, noteFramesToTime, outputToNotesPoly} from '@spotify/basic-pitch'
self.onmessage=async({data})=>{
 try{
  await setBackend('cpu')
  const model=new BasicPitch(new URL('model.json',self.location.href).href)
  const frames=[],onsets=[]
  await model.evaluateModel(data,(f,o)=>{frames.push(...f);onsets.push(...o)},progress=>postMessage({progress}))
  const notes=noteFramesToTime(outputToNotesPoly(frames,onsets,.4,.3,8))
  postMessage({notes})
 }catch(err){postMessage({error:String(err)})}
}
