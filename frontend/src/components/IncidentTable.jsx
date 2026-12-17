import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const badge = value => `pill ${String(value).toLowerCase()}`;
export default function IncidentTable({ incidents, onResolve }) {
  return <div className="table-wrap"><table>
    <thead><tr><th>INCIDENT</th><th>SERVICE</th><th>SEVERITY</th><th>STATUS</th><th>CREATED</th><th></th></tr></thead>
    <tbody>{incidents.map(item => <tr key={item.id}>
      <td><b>{item.title}</b><small className="sub-id">{item.id}</small></td>
      <td>{item.service}</td><td><span className={badge(item.severity)}>{item.severity}</span></td>
      <td><span className={badge(item.status)}>{item.status}</span></td>
      <td>{new Date(item.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</td>
      <td><button className="table-action" onClick={() => onResolve(item.id)} title="Resolve incident"><ArrowUpRight size={16}/></button></td>
    </tr>)}</tbody>
  </table>{incidents.length === 0 && <div className="empty">No incidents to display.</div>}</div>;
}
