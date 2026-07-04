import { useEffect, useRef, useState } from "react";
import { FaMicrophone, FaArrowRight } from "react-icons/fa";

function InputBox({ sendMessage }) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(" ");
      setText((prevText) => (prevText.trim() ? `${prevText} ${transcript}` : transcript));
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setSpeechSupported(true);
  }, []);

  const handleSend = async () => {
    if (text.trim() === "" && files.length === 0) return;

    const value = text;
    const attachedFiles = files;
    setText("");
    setFiles([]);
    await sendMessage(value, attachedFiles);
  };

  const handleFiles = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length) {
      setFiles((prev) => [...prev, ...selectedFiles]);
    }
    event.target.value = "";
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  };

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      recognitionRef.current.start();
      setListening(true);
    } catch (error) {
      setListening(false);
    }
  };

  return (
    <div className="inputBoxWrap">
      {files.length > 0 && (
        <div className="attachmentList">
          {files.map((file, index) => (
            <div key={`${file.name}-${index}`} className="attachmentChip">
              <span>{file.name}</span>
              <button type="button" onClick={() => removeFile(index)}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="inputBox">
        <input
          type="text"
          placeholder="Type your message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSend();
            }
          }}
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf"
          multiple
          className="hiddenInput"
          onChange={handleFiles}
        />

        <button
          type="button"
          className={`voiceButton ${listening ? "active" : ""}`}
          onClick={toggleListening}
          title={listening ? "Stop listening" : "Speak now"}
        >
          <FaMicrophone />
        </button>
        <button type="button" className="uploadButton" onClick={() => fileInputRef.current?.click()}>
          +
        </button>
        <button type="button" className="sendButton" onClick={handleSend}>
          <FaArrowRight />
        </button>
      </div>
      {!speechSupported && (
        <div className="voiceHint">Voice input is not supported in this browser.</div>
      )}
    </div>
  );
}

export default InputBox;