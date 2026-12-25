import HeartIcon from '../../assets/svg/HeartIcon';
import ShareIcon from '../../assets/svg/ShareIcon';
import { play } from '../../utils/sound';
import './PostActions.css';

// A post's two actions (design.md §20), shared by the blog list and the post page. Drawn the way every app draws them,
// so they read as things to press: an outline heart with its count (filled red once liked), and a bare share icon.
// The pages own the state; these only draw it. `popped`: the heart was just pressed here (pop only then, not on load).

export const LikeButton = ({ liked, count, popped = false, onClick, title = 'this post', className = '' }) => (
    <button
        type="button"
        className={`post-like${liked ? ' is-liked' : ''}${popped ? ' is-popped' : ''} ${className}`}
        onClick={(e) => {
            if (!liked) play('pop'); // only on liking, not unliking
            onClick?.(e);
        }}
        aria-pressed={liked}
        aria-label={`Like ${title}, ${count} ${count === 1 ? 'like' : 'likes'}`}
    >
        <HeartIcon filled={liked} />
        <span className="post-like-count">{count}</span>
    </button>
);

export const ShareButton = ({ copied, onClick, title = 'this post', className = '' }) => (
    <button
        type="button"
        className={`post-share${copied ? ' is-copied' : ''} ${className}`}
        onClick={onClick}
        aria-label={copied ? 'Link copied' : `Copy the link to ${title}`}
    >
        {copied ? <><span aria-hidden="true">✓</span> Copied</> : <ShareIcon />}
    </button>
);
