'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Phone, Mail, BookOpen, Mic, Settings, Home, Upload, Loader2, Play, Square, Volume2, PhoneOff, FileText, Trash2, CheckCircle, Calendar, Clock, Search, Download, Plus, Edit, Save, X } from 'lucide-react'
import { uploadAndTrainDocument, getDocuments, deleteDocuments } from '@/lib/ragKnowledgeBase'

const VOICE_AGENT_ID = '698ed3cbac05507136da6d90'
const RAG_ID = '698ed3ab7049059138dad4e8'

interface CallLog {
  id: string
  date: string
  time: string
  callerId: string
  duration: string
  intent: string
  outcome: 'answered' | 'missed' | 'transferred' | 'voicemail'
  transcript: string
}

interface Message {
  id: string
  callerName: string
  phone: string
  timestamp: string
  message: string
  urgency: 'high' | 'medium' | 'low'
  status: 'pending' | 'completed'
}

interface KnowledgeBaseItem {
  id: string
  category: string
  question: string
  answer: string
}

interface Stats {
  todaysCalls: number
  missedCalls: number
  messagesPending: number
  appointmentsBooked: number
}

interface VoiceSession {
  wsUrl: string
  sampleRate: number
}

function DashboardScreen({ sampleDataMode }: { sampleDataMode: boolean }) {
  const [stats, setStats] = useState<Stats>({
    todaysCalls: 0,
    missedCalls: 0,
    messagesPending: 0,
    appointmentsBooked: 0
  })
  const [recentCalls, setRecentCalls] = useState<CallLog[]>([])
  const [pendingMessages, setPendingMessages] = useState<Message[]>([])

  useEffect(() => {
    if (sampleDataMode) {
      setStats({
        todaysCalls: 47,
        missedCalls: 3,
        messagesPending: 8,
        appointmentsBooked: 12
      })
      setRecentCalls([
        {
          id: '1',
          date: '2026-02-13',
          time: '14:23',
          callerId: '+1 (555) 123-4567',
          duration: '4:32',
          intent: 'Schedule appointment',
          outcome: 'answered',
          transcript: 'Customer called to schedule a consultation appointment for next Tuesday at 2 PM.'
        },
        {
          id: '2',
          date: '2026-02-13',
          time: '13:45',
          callerId: '+1 (555) 987-6543',
          duration: '2:15',
          intent: 'Pricing inquiry',
          outcome: 'answered',
          transcript: 'Customer asked about pricing for premium service package. Provided detailed pricing information.'
        },
        {
          id: '3',
          date: '2026-02-13',
          time: '12:30',
          callerId: '+1 (555) 456-7890',
          duration: '0:00',
          intent: 'General inquiry',
          outcome: 'missed',
          transcript: ''
        },
        {
          id: '4',
          date: '2026-02-13',
          time: '11:15',
          callerId: '+1 (555) 234-5678',
          duration: '6:45',
          intent: 'Technical support',
          outcome: 'transferred',
          transcript: 'Customer needed technical support. Transferred to technical department after initial assessment.'
        }
      ])
      setPendingMessages([
        {
          id: '1',
          callerName: 'Sarah Johnson',
          phone: '+1 (555) 111-2222',
          timestamp: '2026-02-13 15:30',
          message: 'Interested in scheduling a consultation. Available any day next week except Thursday.',
          urgency: 'high',
          status: 'pending'
        },
        {
          id: '2',
          callerName: 'Michael Chen',
          phone: '+1 (555) 333-4444',
          timestamp: '2026-02-13 14:45',
          message: 'Question about payment options and installment plans for services.',
          urgency: 'medium',
          status: 'pending'
        },
        {
          id: '3',
          callerName: 'Emily Rodriguez',
          phone: '+1 (555) 555-6666',
          timestamp: '2026-02-13 13:20',
          message: 'Follow-up on previous inquiry about enterprise package pricing.',
          urgency: 'low',
          status: 'pending'
        }
      ])
    } else {
      setStats({
        todaysCalls: 0,
        missedCalls: 0,
        messagesPending: 0,
        appointmentsBooked: 0
      })
      setRecentCalls([])
      setPendingMessages([])
    }
  }, [sampleDataMode])

  const handleMarkAsHandled = (messageId: string) => {
    setPendingMessages(prev =>
      prev.map(msg => msg.id === messageId ? { ...msg, status: 'completed' as const } : msg)
    )
  }

  const getOutcomeBadgeVariant = (outcome: string) => {
    switch (outcome) {
      case 'answered': return 'default'
      case 'missed': return 'destructive'
      case 'transferred': return 'secondary'
      case 'voicemail': return 'outline'
      default: return 'default'
    }
  }

  const getUrgencyBadgeVariant = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'destructive'
      case 'medium': return 'default'
      case 'low': return 'secondary'
      default: return 'default'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif font-semibold mb-2">Dashboard Overview</h2>
        <p className="text-muted-foreground">Monitor call activity and pending actions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Calls</CardTitle>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todaysCalls}</div>
            <p className="text-xs text-muted-foreground">Total inbound calls today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Missed Calls</CardTitle>
            <PhoneOff className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.missedCalls}</div>
            <p className="text-xs text-muted-foreground">Calls requiring follow-up</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Messages Pending</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.messagesPending}</div>
            <p className="text-xs text-muted-foreground">Awaiting response</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Appointments Booked</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.appointmentsBooked}</div>
            <p className="text-xs text-muted-foreground">Scheduled this week</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-serif">Recent Calls</CardTitle>
            <CardDescription>Latest call activity</CardDescription>
          </CardHeader>
          <CardContent>
            {recentCalls.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Phone className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No calls yet. Enable Sample Data to see examples.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Caller ID</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Outcome</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentCalls.map(call => (
                    <TableRow key={call.id}>
                      <TableCell className="font-medium">{call.time}</TableCell>
                      <TableCell>{call.callerId}</TableCell>
                      <TableCell>{call.duration}</TableCell>
                      <TableCell>
                        <Badge variant={getOutcomeBadgeVariant(call.outcome)}>
                          {call.outcome}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Pending Messages</CardTitle>
            <CardDescription>Messages requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px]">
              {pendingMessages.filter(msg => msg.status === 'pending').length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Mail className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No pending messages. All caught up!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingMessages.filter(msg => msg.status === 'pending').map(msg => (
                    <div key={msg.id} className="border border-border rounded-lg p-3 space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-sm">{msg.callerName}</p>
                          <p className="text-xs text-muted-foreground">{msg.timestamp}</p>
                        </div>
                        <Badge variant={getUrgencyBadgeVariant(msg.urgency)} className="text-xs">
                          {msg.urgency}
                        </Badge>
                      </div>
                      <p className="text-sm">{msg.message}</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => handleMarkAsHandled(msg.id)}
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Mark as Handled
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function CallLogsScreen({ sampleDataMode }: { sampleDataMode: boolean }) {
  const [calls, setCalls] = useState<CallLog[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [outcomeFilter, setOutcomeFilter] = useState('all')
  const [selectedTranscript, setSelectedTranscript] = useState<CallLog | null>(null)

  useEffect(() => {
    if (sampleDataMode) {
      setCalls([
        {
          id: '1',
          date: '2026-02-13',
          time: '14:23',
          callerId: '+1 (555) 123-4567',
          duration: '4:32',
          intent: 'Schedule appointment',
          outcome: 'answered',
          transcript: 'Agent: Good afternoon! Thank you for calling. How may I assist you today?\n\nCaller: Hi, I would like to schedule a consultation appointment.\n\nAgent: I would be happy to help you schedule a consultation. Let me check our available time slots. What day works best for you?\n\nCaller: Next Tuesday around 2 PM would be perfect.\n\nAgent: Perfect! I have Tuesday, February 18th at 2:00 PM available. Would you like me to book that for you?\n\nCaller: Yes, that works great.\n\nAgent: Excellent! I have scheduled your consultation for Tuesday, February 18th at 2:00 PM. You will receive a confirmation email shortly. Is there anything else I can help you with today?\n\nCaller: No, that is all. Thank you!\n\nAgent: You are very welcome! Have a wonderful day.'
        },
        {
          id: '2',
          date: '2026-02-13',
          time: '13:45',
          callerId: '+1 (555) 987-6543',
          duration: '2:15',
          intent: 'Pricing inquiry',
          outcome: 'answered',
          transcript: 'Agent: Good afternoon! Thank you for calling. How may I assist you today?\n\nCaller: I am interested in your premium service package. Can you tell me about the pricing?\n\nAgent: Absolutely! Our premium service package is priced at $299 per month and includes unlimited support, priority scheduling, and access to all premium features. We also offer a 10% discount if you pay annually.\n\nCaller: That sounds reasonable. What is included in the premium features?\n\nAgent: The premium features include advanced analytics, dedicated account manager, custom integrations, and 24/7 priority support. Would you like me to send you detailed information via email?\n\nCaller: Yes, please. My email is customer@example.com.\n\nAgent: Perfect! I will send that information to customer@example.com right away. Is there anything else I can help you with?\n\nCaller: No, that is all. Thank you!\n\nAgent: You are welcome! Have a great day.'
        },
        {
          id: '3',
          date: '2026-02-13',
          time: '12:30',
          callerId: '+1 (555) 456-7890',
          duration: '0:00',
          intent: 'General inquiry',
          outcome: 'missed',
          transcript: ''
        },
        {
          id: '4',
          date: '2026-02-13',
          time: '11:15',
          callerId: '+1 (555) 234-5678',
          duration: '6:45',
          intent: 'Technical support',
          outcome: 'transferred',
          transcript: 'Agent: Good morning! Thank you for calling. How may I assist you today?\n\nCaller: I am having some technical issues with my account access.\n\nAgent: I am sorry to hear that. Let me gather some information to help you. Can you describe the issue you are experiencing?\n\nCaller: I cannot log into my account. I keep getting an error message.\n\nAgent: I understand how frustrating that can be. For technical account issues, I will transfer you to our technical support team who can assist you directly. They will be able to resolve this quickly. Please hold while I connect you.\n\nCaller: Okay, thank you.\n\nAgent: You are welcome! Transferring you now to technical support.'
        },
        {
          id: '5',
          date: '2026-02-13',
          time: '10:30',
          callerId: '+1 (555) 789-0123',
          duration: '1:45',
          intent: 'Business hours inquiry',
          outcome: 'answered',
          transcript: 'Agent: Good morning! Thank you for calling. How may I assist you today?\n\nCaller: What are your business hours?\n\nAgent: We are open Monday through Friday from 9:00 AM to 6:00 PM, and Saturday from 10:00 AM to 4:00 PM. We are closed on Sundays and major holidays.\n\nCaller: Great, thank you!\n\nAgent: You are very welcome! Is there anything else I can help you with today?\n\nCaller: No, that is all.\n\nAgent: Have a wonderful day!'
        },
        {
          id: '6',
          date: '2026-02-13',
          time: '09:50',
          callerId: '+1 (555) 345-6789',
          duration: '3:20',
          intent: 'Service cancellation',
          outcome: 'voicemail',
          transcript: 'Agent: Good morning! Thank you for calling. How may I assist you today?\n\n[No response - caller disconnected, voicemail was left]'
        }
      ])
    } else {
      setCalls([])
    }
  }, [sampleDataMode])

  const filteredCalls = calls.filter(call => {
    const matchesSearch = call.callerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         call.intent.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesOutcome = outcomeFilter === 'all' || call.outcome === outcomeFilter
    return matchesSearch && matchesOutcome
  })

  const handleExportCSV = () => {
    const csv = [
      ['Date', 'Time', 'Caller ID', 'Duration', 'Intent', 'Outcome'].join(','),
      ...filteredCalls.map(call =>
        [call.date, call.time, call.callerId, call.duration, call.intent, call.outcome].join(',')
      )
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `call-logs-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif font-semibold mb-2">Call Logs</h2>
        <p className="text-muted-foreground">Complete history of all calls</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by caller ID or intent..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Label htmlFor="outcome">Filter by Outcome</Label>
              <Select value={outcomeFilter} onValueChange={setOutcomeFilter}>
                <SelectTrigger id="outcome">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="answered">Answered</SelectItem>
                  <SelectItem value="missed">Missed</SelectItem>
                  <SelectItem value="transferred">Transferred</SelectItem>
                  <SelectItem value="voicemail">Voicemail</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleExportCSV} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredCalls.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Phone className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p>No call logs found. Enable Sample Data to see examples.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Caller ID</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Intent</TableHead>
                  <TableHead>Outcome</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCalls.map(call => (
                  <TableRow key={call.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell>{call.date}</TableCell>
                    <TableCell>{call.time}</TableCell>
                    <TableCell className="font-medium">{call.callerId}</TableCell>
                    <TableCell>{call.duration}</TableCell>
                    <TableCell>{call.intent}</TableCell>
                    <TableCell>
                      <Badge variant={call.outcome === 'answered' ? 'default' : call.outcome === 'missed' ? 'destructive' : 'secondary'}>
                        {call.outcome}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedTranscript(call)}
                        disabled={!call.transcript}
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {selectedTranscript && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="font-serif">Call Transcript</CardTitle>
                <CardDescription>
                  {selectedTranscript.date} at {selectedTranscript.time} - {selectedTranscript.callerId}
                </CardDescription>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setSelectedTranscript(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2 whitespace-pre-wrap font-sans text-sm">
                  {selectedTranscript.transcript}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

function MessagesScreen({ sampleDataMode }: { sampleDataMode: boolean }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    if (sampleDataMode) {
      setMessages([
        {
          id: '1',
          callerName: 'Sarah Johnson',
          phone: '+1 (555) 111-2222',
          timestamp: '2026-02-13 15:30',
          message: 'Interested in scheduling a consultation. Available any day next week except Thursday. Please call back at your earliest convenience.',
          urgency: 'high',
          status: 'pending'
        },
        {
          id: '2',
          callerName: 'Michael Chen',
          phone: '+1 (555) 333-4444',
          timestamp: '2026-02-13 14:45',
          message: 'Question about payment options and installment plans for services. Would like to know if monthly payments are available.',
          urgency: 'medium',
          status: 'pending'
        },
        {
          id: '3',
          callerName: 'Emily Rodriguez',
          phone: '+1 (555) 555-6666',
          timestamp: '2026-02-13 13:20',
          message: 'Follow-up on previous inquiry about enterprise package pricing. Need detailed quote for 50+ users.',
          urgency: 'low',
          status: 'pending'
        },
        {
          id: '4',
          callerName: 'David Park',
          phone: '+1 (555) 777-8888',
          timestamp: '2026-02-13 11:30',
          message: 'Requesting information about warranty coverage and service agreements.',
          urgency: 'medium',
          status: 'completed'
        },
        {
          id: '5',
          callerName: 'Jennifer White',
          phone: '+1 (555) 999-0000',
          timestamp: '2026-02-13 09:15',
          message: 'Needs to reschedule appointment originally set for tomorrow. Any afternoon slots available next week?',
          urgency: 'high',
          status: 'completed'
        }
      ])
    } else {
      setMessages([])
    }
  }, [sampleDataMode])

  const handleMarkComplete = (messageId: string) => {
    setMessages(prev =>
      prev.map(msg => msg.id === messageId ? { ...msg, status: 'completed' as const } : msg)
    )
  }

  const handleDelete = (messageId: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== messageId))
  }

  const filteredMessages = messages.filter(msg => {
    if (activeTab === 'all') return true
    if (activeTab === 'pending') return msg.status === 'pending'
    if (activeTab === 'completed') return msg.status === 'completed'
    return true
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif font-semibold mb-2">Messages</h2>
        <p className="text-muted-foreground">View and manage caller messages</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Messages</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4 mt-6">
          {filteredMessages.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                <Mail className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p>No messages found. Enable Sample Data to see examples.</p>
              </CardContent>
            </Card>
          ) : (
            filteredMessages.map(msg => (
              <Card key={msg.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg font-serif">{msg.callerName}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Phone className="h-3 w-3" />
                        {msg.phone}
                        <span className="mx-2">•</span>
                        <Clock className="h-3 w-3" />
                        {msg.timestamp}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant={msg.urgency === 'high' ? 'destructive' : msg.urgency === 'medium' ? 'default' : 'secondary'}>
                        {msg.urgency}
                      </Badge>
                      <Badge variant={msg.status === 'pending' ? 'outline' : 'default'}>
                        {msg.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">{msg.message}</p>
                  <div className="flex gap-2">
                    {msg.status === 'pending' && (
                      <Button
                        size="sm"
                        onClick={() => handleMarkComplete(msg.id)}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Mark Complete
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Call Back
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(msg.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function KnowledgeBaseScreen({ sampleDataMode }: { sampleDataMode: boolean }) {
  const [items, setItems] = useState<KnowledgeBaseItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState('business-hours')
  const [editingItem, setEditingItem] = useState<KnowledgeBaseItem | null>(null)
  const [newQuestion, setNewQuestion] = useState('')
  const [newAnswer, setNewAnswer] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadSuccess, setUploadSuccess] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const categories = [
    { id: 'business-hours', label: 'Business Hours' },
    { id: 'services', label: 'Services' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'policies', label: 'Policies' },
    { id: 'departments', label: 'Departments' }
  ]

  useEffect(() => {
    if (sampleDataMode) {
      setItems([
        {
          id: '1',
          category: 'business-hours',
          question: 'What are your business hours?',
          answer: 'We are open Monday through Friday from 9:00 AM to 6:00 PM, and Saturday from 10:00 AM to 4:00 PM. We are closed on Sundays and major holidays.'
        },
        {
          id: '2',
          category: 'business-hours',
          question: 'Are you open on holidays?',
          answer: 'We are closed on major holidays including New Year\'s Day, Memorial Day, Independence Day, Labor Day, Thanksgiving, and Christmas.'
        },
        {
          id: '3',
          category: 'services',
          question: 'What services do you offer?',
          answer: 'We offer comprehensive consulting services, technical support, training programs, and custom solution development tailored to your business needs.'
        },
        {
          id: '4',
          category: 'services',
          question: 'Do you provide emergency support?',
          answer: 'Yes, we offer 24/7 emergency support for premium and enterprise clients. Standard clients can access emergency support for an additional fee.'
        },
        {
          id: '5',
          category: 'pricing',
          question: 'What are your pricing plans?',
          answer: 'We offer three tiers: Basic ($99/month), Premium ($299/month), and Enterprise (custom pricing). Each tier includes different levels of support and features.'
        },
        {
          id: '6',
          category: 'pricing',
          question: 'Do you offer discounts?',
          answer: 'Yes, we offer a 10% discount for annual subscriptions and volume discounts for enterprise clients with 50+ users.'
        },
        {
          id: '7',
          category: 'policies',
          question: 'What is your cancellation policy?',
          answer: 'You can cancel anytime with 30 days notice. Annual subscriptions can be cancelled with a prorated refund for unused months.'
        },
        {
          id: '8',
          category: 'departments',
          question: 'How do I reach technical support?',
          answer: 'Technical support can be reached by calling our main number and selecting option 2, or by emailing support@company.com.'
        }
      ])
    } else {
      setItems([])
    }
  }, [sampleDataMode])

  const filteredItems = items.filter(item => item.category === selectedCategory)

  const handleSaveItem = () => {
    if (!newQuestion.trim() || !newAnswer.trim()) return

    if (editingItem) {
      setItems(prev =>
        prev.map(item =>
          item.id === editingItem.id
            ? { ...item, question: newQuestion, answer: newAnswer }
            : item
        )
      )
      setEditingItem(null)
    } else {
      const newItem: KnowledgeBaseItem = {
        id: Date.now().toString(),
        category: selectedCategory,
        question: newQuestion,
        answer: newAnswer
      }
      setItems(prev => [...prev, newItem])
    }

    setNewQuestion('')
    setNewAnswer('')
  }

  const handleEditItem = (item: KnowledgeBaseItem) => {
    setEditingItem(item)
    setNewQuestion(item.question)
    setNewAnswer(item.answer)
  }

  const handleDeleteItem = (itemId: string) => {
    setItems(prev => prev.filter(item => item.id !== itemId))
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    setUploadError('')
    setUploadSuccess('')

    try {
      const file = files[0]
      const result = await uploadAndTrainDocument(RAG_ID, file)

      if (result) {
        setUploadSuccess(`Successfully uploaded ${file.name} to knowledge base`)
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Failed to upload file')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif font-semibold mb-2">Knowledge Base</h2>
        <p className="text-muted-foreground">Manage FAQs and business information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="font-serif text-lg">Categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {categories.map(category => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.label}
              </Button>
            ))}
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Upload Documents</CardTitle>
              <CardDescription>Add PDF documents to the knowledge base (RAG ID: {RAG_ID})</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload PDF
                    </>
                  )}
                </Button>
              </div>
              {uploadError && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                  {uploadError}
                </div>
              )}
              {uploadSuccess && (
                <div className="text-sm text-green-700 bg-green-50 p-3 rounded-md">
                  {uploadSuccess}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">
                {editingItem ? 'Edit FAQ' : 'Add New FAQ'}
              </CardTitle>
              <CardDescription>
                {categories.find(c => c.id === selectedCategory)?.label}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="question">Question</Label>
                <Input
                  id="question"
                  placeholder="Enter question..."
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="answer">Answer</Label>
                <Textarea
                  id="answer"
                  placeholder="Enter answer..."
                  rows={4}
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSaveItem}>
                  <Save className="h-4 w-4 mr-2" />
                  {editingItem ? 'Update' : 'Add'} FAQ
                </Button>
                {editingItem && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditingItem(null)
                      setNewQuestion('')
                      setNewAnswer('')
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Existing FAQs</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredItems.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No FAQs in this category. Add one above or enable Sample Data.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredItems.map(item => (
                    <div key={item.id} className="border border-border rounded-lg p-4 space-y-2">
                      <div className="flex items-start justify-between">
                        <h4 className="font-medium">{item.question}</h4>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEditItem(item)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDeleteItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{item.answer}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function TestVoiceCallScreen() {
  const [isConnecting, setIsConnecting] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [transcript, setTranscript] = useState<Array<{ speaker: string; text: string }>>([])
  const [error, setError] = useState('')
  const [thinking, setThinking] = useState(false)

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const nextPlayTimeRef = useRef(0)
  const isMutedRef = useRef(false)
  const sampleRateRef = useRef(24000)

  const startCall = async () => {
    setIsConnecting(true)
    setError('')
    setTranscript([])
    setThinking(false)
    nextPlayTimeRef.current = 0

    try {
      const response = await fetch('https://voice-sip.studio.lyzr.ai/session/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          agentId: VOICE_AGENT_ID
        })
      })

      if (!response.ok) {
        throw new Error(`Failed to start session: ${response.status}`)
      }

      const data = await response.json()
      const wsUrl = data.wsUrl
      const sampleRate = data.audioConfig?.sampleRate ?? 24000
      sampleRateRef.current = sampleRate

      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = async () => {
        setIsConnected(true)
        setIsConnecting(false)

        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
          streamRef.current = stream

          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
            sampleRate: sampleRate
          })
          audioContextRef.current = audioContext

          const source = audioContext.createMediaStreamSource(stream)
          const processor = audioContext.createScriptProcessor(4096, 1, 1)
          processorRef.current = processor

          processor.onaudioprocess = (e) => {
            if (!isMutedRef.current && ws.readyState === WebSocket.OPEN) {
              const inputData = e.inputBuffer.getChannelData(0)
              const pcm16 = new Int16Array(inputData.length)
              for (let i = 0; i < inputData.length; i++) {
                const s = Math.max(-1, Math.min(1, inputData[i]))
                pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
              }
              const base64Audio = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)))
              ws.send(JSON.stringify({
                type: 'audio',
                audio: base64Audio,
                sampleRate: sampleRate
              }))
            }
          }

          const silentGain = audioContext.createGain()
          silentGain.gain.value = 0
          silentGain.connect(audioContext.destination)

          source.connect(processor)
          processor.connect(silentGain)
        } catch (err) {
          setError('Microphone access denied')
          ws.close()
        }
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)

          if (msg.type === 'audio' && msg.audio && audioContextRef.current) {
            const binaryString = atob(msg.audio)
            const bytes = new Uint8Array(binaryString.length)
            for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i)
            }
            const pcm16 = new Int16Array(bytes.buffer)
            const float32 = new Float32Array(pcm16.length)
            for (let i = 0; i < pcm16.length; i++) {
              float32[i] = pcm16[i] / (pcm16[i] < 0 ? 0x8000 : 0x7FFF)
            }

            const audioBuffer = audioContextRef.current.createBuffer(1, float32.length, sampleRateRef.current)
            audioBuffer.getChannelData(0).set(float32)

            const sourceNode = audioContextRef.current.createBufferSource()
            sourceNode.buffer = audioBuffer
            sourceNode.connect(audioContextRef.current.destination)

            const now = audioContextRef.current.currentTime
            const startTime = Math.max(now, nextPlayTimeRef.current)
            sourceNode.start(startTime)
            nextPlayTimeRef.current = startTime + audioBuffer.duration
          } else if (msg.type === 'transcript') {
            if (msg.role === 'user' && msg.transcript) {
              setTranscript(prev => [...prev, { speaker: 'You', text: msg.transcript }])
            } else if (msg.role === 'assistant' && msg.transcript) {
              setTranscript(prev => [...prev, { speaker: 'Agent', text: msg.transcript }])
            }
          } else if (msg.type === 'thinking') {
            setThinking(true)
          } else if (msg.type === 'clear') {
            setThinking(false)
          } else if (msg.type === 'error') {
            setError(msg.message || 'An error occurred')
          }
        } catch (err) {
          console.error('Error processing message:', err)
        }
      }

      ws.onerror = () => {
        setError('WebSocket connection error')
        setIsConnected(false)
        setIsConnecting(false)
      }

      ws.onclose = () => {
        setIsConnected(false)
        setIsConnecting(false)
        nextPlayTimeRef.current = 0

        if (processorRef.current) {
          processorRef.current.disconnect()
          processorRef.current = null
        }
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
          streamRef.current = null
        }
        if (audioContextRef.current) {
          audioContextRef.current.close()
          audioContextRef.current = null
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start call')
      setIsConnecting(false)
    }
  }

  const endCall = () => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    setIsConnected(false)
    setThinking(false)
    nextPlayTimeRef.current = 0
  }

  const toggleMute = () => {
    setIsMuted(prev => !prev)
    isMutedRef.current = !isMutedRef.current
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif font-semibold mb-2">Test Voice Call</h2>
        <p className="text-muted-foreground">Test the voice receptionist in real-time</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Call Controls</CardTitle>
            <CardDescription>Start a test call with the AI receptionist</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              {!isConnected && !isConnecting && (
                <Button
                  size="lg"
                  onClick={startCall}
                  className="h-16 w-16 rounded-full"
                >
                  <Phone className="h-6 w-6" />
                </Button>
              )}

              {isConnecting && (
                <div className="text-center space-y-2">
                  <Loader2 className="h-16 w-16 mx-auto animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Connecting...</p>
                </div>
              )}

              {isConnected && (
                <>
                  <div className="flex gap-4">
                    <Button
                      size="lg"
                      variant={isMuted ? 'destructive' : 'outline'}
                      onClick={toggleMute}
                      className="h-16 w-16 rounded-full"
                    >
                      {isMuted ? <PhoneOff className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                    </Button>
                    <Button
                      size="lg"
                      variant="destructive"
                      onClick={endCall}
                      className="h-16 w-16 rounded-full"
                    >
                      <Square className="h-6 w-6" />
                    </Button>
                  </div>
                  <div className="text-center space-y-1">
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse" />
                      <p className="font-medium">Call Active</p>
                    </div>
                    {thinking && (
                      <p className="text-sm text-muted-foreground">Agent is thinking...</p>
                    )}
                  </div>
                </>
              )}
            </div>

            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </div>
            )}

            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="font-medium">Instructions:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Click the phone button to start a call</li>
                <li>Allow microphone access when prompted</li>
                <li>Speak naturally to the AI receptionist</li>
                <li>Use the mute button to pause audio input</li>
                <li>Click the stop button to end the call</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Live Transcript</CardTitle>
            <CardDescription>Real-time conversation transcript</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              {transcript.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Mic className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>Start a call to see the transcript</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transcript.map((entry, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg ${entry.speaker === 'You' ? 'bg-primary/10 ml-8' : 'bg-muted mr-8'}`}
                    >
                      <p className="font-medium text-sm mb-1">{entry.speaker}</p>
                      <p className="text-sm">{entry.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SettingsScreen({ sampleDataMode }: { sampleDataMode: boolean }) {
  const [companyName, setCompanyName] = useState('')
  const [greetingMessage, setGreetingMessage] = useState('')
  const [personalityTone, setPersonalityTone] = useState('professional')
  const [departments, setDepartments] = useState<Array<{ name: string; number: string }>>([])
  const [calendarConnected, setCalendarConnected] = useState(false)
  const [defaultDuration, setDefaultDuration] = useState('30')

  useEffect(() => {
    if (sampleDataMode) {
      setCompanyName('Acme Corporation')
      setGreetingMessage('Thank you for calling Acme Corporation. How may I assist you today?')
      setPersonalityTone('friendly')
      setDepartments([
        { name: 'Sales', number: '+1 (555) 100-0001' },
        { name: 'Support', number: '+1 (555) 100-0002' },
        { name: 'Billing', number: '+1 (555) 100-0003' }
      ])
      setCalendarConnected(true)
      setDefaultDuration('60')
    } else {
      setCompanyName('')
      setGreetingMessage('')
      setPersonalityTone('professional')
      setDepartments([])
      setCalendarConnected(false)
      setDefaultDuration('30')
    }
  }, [sampleDataMode])

  const handleAddDepartment = () => {
    setDepartments(prev => [...prev, { name: '', number: '' }])
  }

  const handleRemoveDepartment = (index: number) => {
    setDepartments(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpdateDepartment = (index: number, field: 'name' | 'number', value: string) => {
    setDepartments(prev =>
      prev.map((dept, i) =>
        i === index ? { ...dept, [field]: value } : dept
      )
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif font-semibold mb-2">Settings</h2>
        <p className="text-muted-foreground">Configure voice agent behavior and integrations</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Business Profile</CardTitle>
            <CardDescription>Basic company information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="company-name">Company Name</Label>
              <Input
                id="company-name"
                placeholder="Enter company name..."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="greeting">Greeting Message</Label>
              <Textarea
                id="greeting"
                placeholder="Enter custom greeting message..."
                rows={3}
                value={greetingMessage}
                onChange={(e) => setGreetingMessage(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                This message will be used when the AI receptionist answers calls
              </p>
            </div>
            <Button>
              <Save className="h-4 w-4 mr-2" />
              Save Profile
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Call Routing</CardTitle>
            <CardDescription>Department names and transfer numbers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {departments.map((dept, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder="Department name..."
                  value={dept.name}
                  onChange={(e) => handleUpdateDepartment(index, 'name', e.target.value)}
                />
                <Input
                  placeholder="Phone number..."
                  value={dept.number}
                  onChange={(e) => handleUpdateDepartment(index, 'number', e.target.value)}
                />
                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => handleRemoveDepartment(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <div className="flex gap-2">
              <Button onClick={handleAddDepartment} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Department
              </Button>
              <Button>
                <Save className="h-4 w-4 mr-2" />
                Save Routing
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Calendar Integration</CardTitle>
            <CardDescription>Google Calendar connection settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5" />
                <div>
                  <p className="font-medium">Google Calendar</p>
                  <p className="text-sm text-muted-foreground">
                    {calendarConnected ? 'Connected' : 'Not connected'}
                  </p>
                </div>
              </div>
              <Badge variant={calendarConnected ? 'default' : 'secondary'}>
                {calendarConnected ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Default Appointment Duration (minutes)</Label>
              <Select value={defaultDuration} onValueChange={setDefaultDuration}>
                <SelectTrigger id="duration">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">60 minutes</SelectItem>
                  <SelectItem value="90">90 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant={calendarConnected ? 'destructive' : 'default'}>
              {calendarConnected ? 'Disconnect' : 'Connect'} Google Calendar
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Voice Settings</CardTitle>
            <CardDescription>AI personality and behavior</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="personality">Personality Tone</Label>
              <Select value={personalityTone} onValueChange={setPersonalityTone}>
                <SelectTrigger id="personality">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="friendly">Friendly</SelectItem>
                  <SelectItem value="formal">Formal</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Adjust how the AI receptionist communicates with callers
              </p>
            </div>
            <Button>
              <Save className="h-4 w-4 mr-2" />
              Save Voice Settings
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function Home() {
  const [activeScreen, setActiveScreen] = useState('dashboard')
  const [sampleDataMode, setSampleDataMode] = useState(false)

  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'calls', label: 'Call Logs', icon: Phone },
    { id: 'messages', label: 'Messages', icon: Mail },
    { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },
    { id: 'test', label: 'Test Call', icon: Mic },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        <aside className="w-64 border-r border-border bg-card">
          <div className="p-6 border-b border-border">
            <h1 className="text-2xl font-serif font-bold text-foreground">Voice Receptionist</h1>
            <p className="text-sm text-muted-foreground mt-1">Admin Dashboard</p>
          </div>
          <nav className="p-4 space-y-2">
            {navigation.map(item => {
              const Icon = item.icon
              return (
                <Button
                  key={item.id}
                  variant={activeScreen === item.id ? 'default' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveScreen(item.id)}
                >
                  <Icon className="h-4 w-4 mr-3" />
                  {item.label}
                </Button>
              )
            })}
          </nav>

          <div className="absolute bottom-0 w-64 p-4 border-t border-border bg-card">
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="sample-data" className="text-sm font-medium">Sample Data</Label>
                  <Switch
                    id="sample-data"
                    checked={sampleDataMode}
                    onCheckedChange={setSampleDataMode}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {sampleDataMode ? 'Showing example data' : 'Using real data'}
                </p>
              </CardContent>
            </Card>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            {activeScreen === 'dashboard' && <DashboardScreen sampleDataMode={sampleDataMode} />}
            {activeScreen === 'calls' && <CallLogsScreen sampleDataMode={sampleDataMode} />}
            {activeScreen === 'messages' && <MessagesScreen sampleDataMode={sampleDataMode} />}
            {activeScreen === 'knowledge' && <KnowledgeBaseScreen sampleDataMode={sampleDataMode} />}
            {activeScreen === 'test' && <TestVoiceCallScreen />}
            {activeScreen === 'settings' && <SettingsScreen sampleDataMode={sampleDataMode} />}
          </div>
        </main>
      </div>
    </div>
  )
}
