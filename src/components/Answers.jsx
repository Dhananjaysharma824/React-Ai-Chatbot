import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { checkHeading, replaceHeadingstarts, formatMarkdown, detectCodeBlock } from "./helper";


export const Answer = ({ ans, totalResult, index }) => {
  const [heading, setHeading] = useState(false);
  const [isList, setIsList] = useState(false);
  const [listType, setListType] = useState(""); // "bullet" or "ordered"
  const [answer, setAnswer] = useState(ans);
  const [isCode, setIsCode] = useState(false);

  useEffect(() => {
    const trimmed = ans.trim();
    if (detectCodeBlock(ans)) {
      setIsCode(true);
    } else if (checkHeading(ans)) {
      setHeading(true);
      setAnswer(replaceHeadingstarts(ans));
    } else if (/^[\*\-\+]\s+/.test(trimmed)) {
      setIsList(true);
      setListType("bullet");
      setAnswer(trimmed.replace(/^[\*\-\+]\s+/, ""));
    } else if (/^\d+\.\s+/.test(trimmed)) {
      setIsList(true);
      setListType("ordered");
      setAnswer(trimmed);
    } else {
      setAnswer(ans);
    }
  }, [ans]);

  if (isCode) {
    return (
      <div className="my-2 pl-4">
        <div dangerouslySetInnerHTML={{
          __html: formatMarkdown(answer)
        }} />
      </div>
    );
  }

  if (heading) {
    return (
      <div 
        className="text-lg font-bold text-white mt-3 mb-1" 
        dangerouslySetInnerHTML={{
          __html: formatMarkdown(answer)
        }} 
      />
    );
  }

  if (isList) {
    if (listType === "bullet") {
      return (
        <div className="pl-6 py-0.5 text-zinc-200 flex items-start gap-1.5">
          <span className="flex-shrink-0">•</span>
          <div className="flex-1" dangerouslySetInnerHTML={{
            __html: formatMarkdown(answer)
          }} />
        </div>
      );
    } else {
      const match = answer.match(/^(\d+\.)\s+(.*)/);
      if (match) {
        return (
          <div className="pl-6 py-0.5 text-zinc-200 flex items-start gap-1.5">
            <span className="font-medium flex-shrink-0">{match[1]}</span>
            <div className="flex-1" dangerouslySetInnerHTML={{
              __html: formatMarkdown(match[2])
            }} />
          </div>
        );
      }
    }
  }

  return (
    <div 
      className="py-1 text-zinc-250" 
      dangerouslySetInnerHTML={{
        __html: formatMarkdown(answer)
      }} 
    />
  );
};

export default Answer;
