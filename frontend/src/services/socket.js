import { io } from 'socket.io-client';

class SocketService {
    constructor() {
        this.socket = null;
    }

    connect() {
        if (!this.socket) {
            this.socket = io('http://localhost:5000', {
                transports: ['websocket'],
                autoConnect: true,
            });

            this.socket.on('connect', () => {
                console.log('Socket connected:', this.socket.id);
            });

            this.socket.on('disconnect', () => {
                console.log('Socket disconnected');
            });
        }
        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    joinPoll(pollId) {
        if (this.socket) {
            this.socket.emit('join-poll', pollId);
        }
    }

    leavePoll(pollId) {
        if (this.socket) {
            this.socket.emit('leave-poll', pollId);
        }
    }

    onVoteUpdate(callback) {
        if (this.socket) {
            this.socket.on('vote-update', callback);
        }
    }

    offVoteUpdate() {
        if (this.socket) {
            this.socket.off('vote-update');
        }
    }
}

export default new SocketService();