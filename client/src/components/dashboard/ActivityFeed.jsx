import { Link } from "react-router-dom";
import { describeActivity } from "../../utils/activity.js";
import { timeAgo } from "../../utils/format.js";

export default function ActivityFeed({ items, perspective }) {
  if (items.length === 0) {
    return <p className="text-muted mb-0">No activity yet.</p>;
  }

  return (
    <ul className="fh-activity">
      {items.map((item, index) => {
        const text = describeActivity(item, perspective);
        return (
          <li key={`${item.type}-${item.date}-${index}`}>
            <div className="fw-semibold">
              {item.path ? (
                <Link to={item.path} className="text-decoration-none">
                  {text}
                </Link>
              ) : (
                text
              )}
            </div>
            <div className="small text-muted">
              {item.projectTitle && <>{item.projectTitle} &middot; </>}
              {timeAgo(item.date)}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
