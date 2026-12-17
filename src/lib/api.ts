const BASE=process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/v1";
export type User={id:string;displayName:string;email:string;level:string};
export type Module={id:string;slug:string;title:string;description:string;sortOrder:number;level:string;accent:string;status:"PUBLISHED"|"PREVIEW";prerequisites:string;estimatedMinutes:number;lessonCount:number;completedLessons:number;completionPercent:number};
export type Lesson={id:string;slug:string;title:string;summary:string;difficulty:string;estimatedMinutes:number;lessonGroup:string;completionPercent:number;bookmarked:boolean;mastery:number|null;interviewPriority?:string;minVersion?:number;featureStatus?:string;sourceUrl?:string};
export type Detail=Lesson&{exampleVersion?:number;moduleId:string;moduleSlug?:string;contentMarkdown:string;advanced:string;codeExample:string;expectedOutput:string;practice:string;interviewQuestion:string;interviewAnswer:string;visualizer:string|null;diagramJson:string;note:string};
export type Dashboard={total:number;completed:number;xp:number;attempts:number;mastery:number|null;activity:{day:string;points:number}[];bookmarks:{title:string;slug:string}[];recent:{title:string;slug:string;module:string}[];attemptHistory:{title:string;score:number;submitted:string}[];next:{title:string;slug:string;module:string}[];streak:number;dailyGoal:number;todayXp:number;dueReviews:number;weakTopics:{title:string;slug:string;mistakes:number}[];exercisesSolved:number;learningGoal:string};
export type Question={id:string;prompt:string;optionA:string;optionB:string;optionC:string;optionD:string};
export type QuizResult={score:number;feedback:{correctOption:number;explanation:string}[]};
export type Lab={id:string;title:string;category:string;difficulty:string;summary:string;requirements:string;tasks:string[];criteria:string[];completed:number[]};
export type Interview={lessonId:string;seniority:string;slug:string;title:string;module:string;difficulty:string;question:string;answer:string};
export async function api<T>(path:string,token?:string,method="GET",body?:unknown):Promise<T>{
 const r=await fetch(BASE+path,{method,headers:{...(body!==undefined?{"Content-Type":"application/json"}:{}),...(token?{Authorization:"Bearer "+token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{}),cache:"no-store"});
 const value=await r.json().catch(()=>null);
 if(!r.ok){if(r.status===401&&token&&typeof window!=="undefined")window.dispatchEvent(new Event("academy-session-expired"));throw new Error(value?.error||"Request failed ("+r.status+").");}
 return value as T;
}
