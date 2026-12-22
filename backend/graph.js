import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import llm from "./config/llm.js";

import {ToolNode} from "@langchain/langgraph/prebuilt"
import webSearchTool from "./config/tools/websearchTool.js";
import fetchTool from "./config/tools/fetchTool.js";

const tools=[webSearchTool,fetchTool]

const llmwithTools=llm.bindTools(tools)

const llmRes=async (state)=>{
    const response=await llmwithTools.invoke(state.messages)
    return {
        messages:[response]
    }

}

const toolNode=new ToolNode(tools)

const shouldcontinue=async (state)=>{
    const lastMessage=state.messages[state.messages.length-1]

    if(lastMessage.tool_calls.length==0){
        return "__end__"
    }else{
        return "toolNode"
    }
}

const graph=new StateGraph(MessagesAnnotation)
            .addNode("llm",llmRes)
            .addNode("toolNode",toolNode)
            .addEdge("__start__","llm")
            .addConditionalEdges("llm",shouldcontinue)
            .addEdge("toolNode","llm")
            .compile()

export default graph

