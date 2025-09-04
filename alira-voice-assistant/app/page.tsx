"use client"

import type React from "react"

import { useState, useEffect, useRef, useCallback } from "react"
import { Mic, MicOff, Send, User, Bot, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Message {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null
  onend: ((this: SpeechRecognition, ev: Event) => any) | null
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null
  onerror: ((this: SpeechRecognition, ev: Event) => any) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition
    webkitSpeechRecognition: new () => SpeechRecognition
  }
}

export default function AliraVoiceAssistant() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [currentInput, setCurrentInput] = useState("")
  const [textInput, setTextInput] = useState("")

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const waveformRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Initialize speech recognition and synthesis
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = "en-US"
      }
      synthRef.current = window.speechSynthesis
    }
  }, [])

  // Waveform animation
  useEffect(() => {
    if ((isListening || isSpeaking) && waveformRef.current) {
      const bars = waveformRef.current.children
      const animateWaveform = () => {
        Array.from(bars).forEach((bar) => {
          const height = Math.random() * (isSpeaking ? 25 : 15) + (isSpeaking ? 8 : 4)
          ;(bar as HTMLElement).style.height = `${height}px`
        })
      }
      const interval = setInterval(animateWaveform, 120)
      return () => clearInterval(interval)
    }
  }, [isListening, isSpeaking])

  // Text-to-speech function
  const speak = useCallback((text: string) => {
    if (!synthRef.current) return

    setIsSpeaking(true)
    const utterance = new SpeechSynthesisUtterance(text)

    // Set female voice
    const voices = synthRef.current.getVoices()
    const femaleVoice =
      voices.find(
        (voice) =>
          voice.name.includes("Female") ||
          voice.name.includes("Samantha") ||
          voice.name.includes("Karen") ||
          voice.name.includes("Moira") ||
          voice.gender === "female",
      ) || voices.find((voice) => voice.lang.startsWith("en"))

    if (femaleVoice) {
      utterance.voice = femaleVoice
    }

    utterance.rate = 0.9
    utterance.pitch = 1.1
    utterance.volume = 0.8

    utterance.onend = () => {
      setIsSpeaking(false)
    }

    synthRef.current.speak(utterance)
  }, [])

  // Process voice commands - Comprehensive Alexa-like commands
  const processCommand = useCallback(
    (command: string) => {
      const lowerCommand = command.toLowerCase().trim()
      let response = ""

      // Greeting commands
      if (lowerCommand.includes("hello") || lowerCommand.includes("hi") || lowerCommand === "alira") {
        response = "Hello! How can I help you today?"
      }

      // Time and date commands
      else if (lowerCommand.includes("time") || lowerCommand.includes("what time")) {
        const now = new Date()
        response = `The current time is ${now.toLocaleTimeString()}`
      } else if (
        lowerCommand.includes("date") ||
        lowerCommand.includes("what date") ||
        lowerCommand.includes("today")
      ) {
        const now = new Date()
        response = `Today is ${now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`
      } else if (lowerCommand.includes("day") || lowerCommand.includes("what day")) {
        const now = new Date()
        response = `Today is ${now.toLocaleDateString("en-US", { weekday: "long" })}`
      }

      // Web navigation commands
      else if (lowerCommand.includes("open youtube") || lowerCommand.includes("youtube")) {
        window.open("https://youtube.com", "_blank")
        response = "Opening YouTube for you"
      } else if (lowerCommand.includes("open google") || lowerCommand === "google") {
        window.open("https://google.com", "_blank")
        response = "Opening Google for you"
      } else if (lowerCommand.includes("open facebook") || lowerCommand.includes("facebook")) {
        window.open("https://facebook.com", "_blank")
        response = "Opening Facebook for you"
      } else if (lowerCommand.includes("open instagram") || lowerCommand.includes("instagram")) {
        window.open("https://instagram.com", "_blank")
        response = "Opening Instagram for you"
      } else if (lowerCommand.includes("open twitter") || lowerCommand.includes("twitter")) {
        window.open("https://twitter.com", "_blank")
        response = "Opening Twitter for you"
      } else if (lowerCommand.includes("open netflix") || lowerCommand.includes("netflix")) {
        window.open("https://netflix.com", "_blank")
        response = "Opening Netflix for you"
      } else if (lowerCommand.includes("open amazon") || lowerCommand.includes("amazon")) {
        window.open("https://amazon.com", "_blank")
        response = "Opening Amazon for you"
      } else if (lowerCommand.includes("open whatsapp") || lowerCommand.includes("whatsapp")) {
        window.open("https://web.whatsapp.com", "_blank")
        response = "Opening WhatsApp Web for you"
      } else if (lowerCommand.includes("open gmail") || lowerCommand.includes("gmail")) {
        window.open("https://gmail.com", "_blank")
        response = "Opening Gmail for you"
      } else if (lowerCommand.includes("open linkedin") || lowerCommand.includes("linkedin")) {
        window.open("https://linkedin.com", "_blank")
        response = "Opening LinkedIn for you"
      }

      // Search commands
      else if (lowerCommand.includes("search for") || lowerCommand.includes("search")) {
        const searchTerm = lowerCommand.replace(/.*search for|.*search/i, "").trim()
        if (searchTerm) {
          window.open(`https://google.com/search?q=${encodeURIComponent(searchTerm)}`, "_blank")
          response = `Searching for ${searchTerm} on Google`
        } else {
          response = "What would you like me to search for?"
        }
      } else if (lowerCommand.includes("google")) {
        const searchTerm = lowerCommand.replace(/.*google/i, "").trim()
        if (searchTerm) {
          window.open(`https://google.com/search?q=${encodeURIComponent(searchTerm)}`, "_blank")
          response = `Searching for ${searchTerm} on Google`
        }
      }

      // Music and entertainment commands
      else if (lowerCommand.includes("play music") || lowerCommand.includes("music")) {
        window.open("https://spotify.com", "_blank")
        response = "Opening Spotify to play music"
      } else if (lowerCommand.includes("play") && lowerCommand.includes("song")) {
        const song = lowerCommand.replace(/.*play|song.*/gi, "").trim()
        if (song) {
          window.open(`https://youtube.com/results?search_query=${encodeURIComponent(song)}`, "_blank")
          response = `Searching for ${song} on YouTube`
        } else {
          window.open("https://spotify.com", "_blank")
          response = "Opening Spotify for music"
        }
      }

      // Weather command
      else if (lowerCommand.includes("weather")) {
        window.open("https://weather.com", "_blank")
        response = "Opening weather information for you"
      }

      // News commands
      else if (lowerCommand.includes("news") || lowerCommand.includes("headlines")) {
        window.open("https://news.google.com", "_blank")
        response = "Opening Google News for latest headlines"
      }

      // Wikipedia and information commands
      else if (lowerCommand.includes("wikipedia") || lowerCommand.includes("tell me about")) {
        const topic = lowerCommand.replace(/.*wikipedia|.*tell me about/i, "").trim()
        if (topic) {
          window.open(`https://wikipedia.org/wiki/${encodeURIComponent(topic)}`, "_blank")
          response = `Opening Wikipedia page for ${topic}`
        } else {
          response = "What would you like to know about?"
        }
      } else if (lowerCommand.includes("who is") || lowerCommand.includes("what is")) {
        const query = lowerCommand.replace(/who is|what is/i, "").trim()
        if (query) {
          window.open(`https://google.com/search?q=${encodeURIComponent(query)}`, "_blank")
          response = `Searching for information about ${query}`
        }
      }

      // Shopping commands
      else if (lowerCommand.includes("buy") || lowerCommand.includes("shop")) {
        const item = lowerCommand.replace(/.*buy|.*shop/i, "").trim()
        if (item) {
          window.open(`https://amazon.com/s?k=${encodeURIComponent(item)}`, "_blank")
          response = `Searching for ${item} on Amazon`
        } else {
          window.open("https://amazon.com", "_blank")
          response = "Opening Amazon for shopping"
        }
      }

      // Calculator commands
      else if (lowerCommand.includes("calculate") || lowerCommand.includes("math")) {
        const expression = lowerCommand.replace(/.*calculate|.*math/i, "").trim()
        if (expression) {
          window.open(`https://google.com/search?q=${encodeURIComponent(expression)}`, "_blank")
          response = `Calculating ${expression} for you`
        } else {
          response = "What would you like me to calculate?"
        }
      }

      // Translation commands
      else if (lowerCommand.includes("translate")) {
        const text = lowerCommand.replace(/.*translate/i, "").trim()
        if (text) {
          window.open(`https://translate.google.com/?text=${encodeURIComponent(text)}`, "_blank")
          response = `Opening Google Translate for: ${text}`
        } else {
          window.open("https://translate.google.com", "_blank")
          response = "Opening Google Translate"
        }
      }

      // Email commands
      else if (lowerCommand.includes("email") || lowerCommand.includes("mail")) {
        window.open("https://gmail.com", "_blank")
        response = "Opening Gmail for you"
      }

      // Maps and directions
      else if (lowerCommand.includes("map") || lowerCommand.includes("directions")) {
        const location = lowerCommand.replace(/.*map|.*directions/i, "").trim()
        if (location) {
          window.open(`https://maps.google.com/maps?q=${encodeURIComponent(location)}`, "_blank")
          response = `Opening maps for ${location}`
        } else {
          window.open("https://maps.google.com", "_blank")
          response = "Opening Google Maps"
        }
      }

      // Jokes and entertainment
      else if (lowerCommand.includes("joke") || lowerCommand.includes("funny")) {
        const jokes = [
          "Why don't scientists trust atoms? Because they make up everything!",
          "I told my wife she was drawing her eyebrows too high. She looked surprised.",
          "Why don't eggs tell jokes? They'd crack each other up!",
          "What do you call a fake noodle? An impasta!",
          "Why did the scarecrow win an award? He was outstanding in his field!",
          "What do you call a bear with no teeth? A gummy bear!",
        ]
        response = jokes[Math.floor(Math.random() * jokes.length)]
      }

      // Personal questions
      else if (lowerCommand.includes("how are you")) {
        response = "I'm doing great! Ready to help you with anything you need."
      } else if (lowerCommand.includes("what can you do")) {
        response =
          "I can help you open websites, search for information, play music, tell jokes, provide weather updates, and much more. Just ask me anything!"
      } else if (lowerCommand.includes("thank you") || lowerCommand.includes("thanks")) {
        response = "You're welcome! Is there anything else I can help you with?"
      }

      // Default response for unrecognized commands
      else {
        response =
          "I can help you with opening websites, searching information, playing music, checking weather, telling jokes, and much more. What would you like me to do?"
      }

      addMessage("assistant", response)
      speak(response)
    },
    [speak],
  )

  // Add message to conversation
  const addMessage = (type: "user" | "assistant", content: string) => {
    const message: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, message])
  }

  // Start listening
  const startListening = useCallback(() => {
    if (!recognitionRef.current) return

    setIsListening(true)
    setCurrentInput("")

    recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = ""
      let finalTranscript = ""

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      setCurrentInput(finalTranscript || interimTranscript)

      if (finalTranscript) {
        addMessage("user", finalTranscript)
        processCommand(finalTranscript)
        setIsListening(false)
      }
    }

    recognitionRef.current.onend = () => {
      setIsListening(false)
      setCurrentInput("")
    }

    recognitionRef.current.onerror = () => {
      setIsListening(false)
      setCurrentInput("")
    }

    recognitionRef.current.start()
  }, [processCommand])

  // Stop listening
  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsListening(false)
    setCurrentInput("")
  }

  // Toggle listening
  const toggleListening = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  // Handle text input
  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (textInput.trim()) {
      addMessage("user", textInput)
      processCommand(textInput)
      setTextInput("")
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 bg-slate-800 rounded-lg p-4 border border-slate-700">
          <div className="flex items-center space-x-4">
            {/* Logo */}
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg">
              <div className="text-xl font-bold text-white">A</div>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-blue-300">Alira</h1>
              <p className="text-blue-400 text-sm">AI Voice Assistant</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="text-blue-300 hover:text-white hover:bg-blue-800">
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Main Chat Interface */}
        <div className="bg-slate-800 rounded-lg border border-slate-700 shadow-xl">
          {/* Chat Header with Voice Control */}
          <div className="flex items-center justify-between p-4 border-b border-slate-700">
            <h2 className="text-xl font-semibold text-blue-300">Chat with Alira</h2>

            <div className="flex items-center space-x-4">
              {/* Voice Input Display */}
              {currentInput && (
                <div className="bg-blue-900/50 rounded-lg px-3 py-1 border border-blue-700">
                  <p className="text-blue-200 text-sm">"{currentInput}"</p>
                </div>
              )}

              {/* Waveform */}
              <div className="flex items-center space-x-1 h-8">
                <div ref={waveformRef} className="flex items-end space-x-1">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-1 bg-blue-400 rounded-full transition-all duration-100 ${
                        isListening || isSpeaking ? "opacity-100" : "opacity-30"
                      }`}
                      style={{ height: isListening || isSpeaking ? "12px" : "3px" }}
                    />
                  ))}
                </div>
              </div>

              {/* Microphone Button */}
              <Button
                onClick={toggleListening}
                className={`w-12 h-12 rounded-full transition-all duration-300 ${
                  isListening
                    ? "bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/50"
                    : "bg-slate-600 hover:bg-slate-700"
                }`}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="h-96 overflow-y-auto p-4 space-y-4 bg-slate-900">
            {messages.length === 0 && (
              <div className="text-center py-12">
                <div className="text-4xl mb-4 text-blue-400">🎙️</div>
                <p className="text-lg text-blue-300 mb-2">Welcome to Alira!</p>
                <p className="text-sm text-slate-400">Click the microphone or type a message to start chatting</p>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start space-x-3 ${
                  message.type === "user" ? "flex-row-reverse space-x-reverse" : ""
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.type === "user" ? "bg-blue-600" : "bg-slate-600"
                  }`}
                >
                  {message.type === "user" ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-white" />
                  )}
                </div>
                <div
                  className={`max-w-[75%] rounded-lg p-3 ${
                    message.type === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-700 text-slate-100 border border-slate-600"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">{message.timestamp.toLocaleTimeString()}</p>
                </div>
              </div>
            ))}

            {isSpeaking && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-slate-700 text-slate-100 border border-slate-600 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                      <div
                        className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      />
                      <div
                        className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      />
                    </div>
                    <span className="text-sm">Speaking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Text Input Area */}
          <div className="border-t border-slate-700 p-4 bg-slate-800">
            <form onSubmit={handleTextSubmit} className="flex space-x-3">
              <Input
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type your message here..."
                className="flex-1 bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500"
              />
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 px-6">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Status Bar */}
        <div className="mt-4 text-center">
          <div className="inline-flex items-center space-x-4 text-sm text-slate-400 bg-slate-800 rounded-lg px-4 py-2 border border-slate-700">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <span>Ready</span>
            </div>
            <div className="flex items-center space-x-2">
              <Mic className="w-4 h-4" />
              <span>Voice Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
