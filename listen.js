// Audio stays in this dedicated worker. Only fixed library/model asset URLs are fetched.
self.onmessage=async ({data:{pcm,lang}})=>{
 try{
  self.postMessage({stage:'download'});
  const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js');
  env.allowLocalModels=false;
  env.backends.onnx.wasm.numThreads=1;
  const transcribe=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny',{device:'wasm',dtype:'q8'});
  self.postMessage({stage:'speech'});
  const out=await transcribe(pcm,{task:'transcribe',chunk_length_s:25,stride_length_s:4,...(lang==='auto'?{}:{language:lang})});
  self.postMessage({text:out.text});
 }catch{self.postMessage({error:true})}
};
