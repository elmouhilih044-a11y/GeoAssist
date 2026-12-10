import { useEffect } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Circle,
    useMapEvents,
    useMap
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const icon = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34]
})

const technicianIcon = L.divIcon({
    className: "technician-marker",
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10]
})

function createGroupIcon(count) {
    return L.divIcon({
        className: "group-marker",
        html: `
            <img src="${markerIcon}" alt="" />
            <span>${count}</span>
        `,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    })
}

function SelectPosition({ onSelect }) {
    useMapEvents({
        click(event) {
            if (onSelect) {
                onSelect({
                    type: "Point",
                    coordinates: [
                        event.latlng.lng,
                        event.latlng.lat
                    ]
                });
            }
        }
    })

    return null
}

function MapView({ positions, center, rayon }) {
    const map = useMap();

    const points = JSON.stringify(positions);
    const centerKey = JSON.stringify(center);

    useEffect(() => {
        const coordinates = JSON.parse(points);
        const currentCenter = JSON.parse(centerKey);

        if (currentCenter && rayon > 0) {
            const bounds = L.latLng(currentCenter)
                .toBounds(rayon * 2000);

            map.fitBounds(bounds, {
                padding: [25, 25],
                maxZoom: 14
            });

        } else if (coordinates.length === 1) {
            map.setView(coordinates[0], 13);

        } else if (coordinates.length > 1) {
            map.fitBounds(coordinates, {
                padding: [30, 30],
                maxZoom: 13
            });
        }

    }, [points, centerKey, rayon, map])

    return null;
}

export default function Map({
    location,
    onSelect,
    markers = [],
    positionLabel = "Position sélectionnée",
    rayon = null,
    isTechnician = false
}) {
    const validMarkers = markers.filter(
        (marker) => marker.location?.coordinates?.length === 2
    )

    const groupedMarkers = {};

    validMarkers.forEach((marker) => {
        const coordinates = marker.location.coordinates;
        const key = coordinates.join(",");

        if (!groupedMarkers[key]) {
            groupedMarkers[key] = [];
        }

        groupedMarkers[key].push(marker);
    })

    const groups = Object.values(groupedMarkers);

    const positions = groups.map((group) => [
        group[0].location.coordinates[1],
        group[0].location.coordinates[0]
    ])

    const selectedPosition =
        location?.coordinates?.length === 2
            ? [
                location.coordinates[1],
                location.coordinates[0]
            ]
            : null;

    if (selectedPosition) {
        positions.push(selectedPosition);
    }

    return (
        <MapContainer
            center={selectedPosition || [33.5731, -7.5898]}
            zoom={6}
            className="map"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <SelectPosition onSelect={onSelect} />

            <MapView
                positions={positions}
                center={selectedPosition}
                rayon={rayon}
            />

            {selectedPosition && (
                <Marker
                    position={selectedPosition}
                    icon={isTechnician ? technicianIcon : icon}
                >
                    <Popup>
                        {positionLabel}
                    </Popup>
                </Marker>
            )}

            {selectedPosition && rayon > 0 && (
                <Circle
                    center={selectedPosition}
                    radius={rayon * 1000}
                    pathOptions={{
                        color: "#315B85",
                        fillColor: "#F3B477",
                        fillOpacity: 0.12,
                        weight: 2
                    }}
                />
            )}

            {groups.map((group) => {
                const firstMarker = group[0];

                const coordinates =
                    firstMarker.location.coordinates;

                return (
                    <Marker
                        key={coordinates.join(",")}
                        position={[
                            coordinates[1],
                            coordinates[0]
                        ]}
                        icon={
                            group.length > 1
                                ? createGroupIcon(group.length)
                                : icon
                        }
                    >
                        <Popup maxWidth={300}>
                            <div className="map-popup">

                                {group.length > 1 && (
                                    <h3>
                                        {group.length} éléments à cette position
                                    </h3>
                                )}

                                {group.map((marker) => (
                                    <div
                                        className="map-popup-item"
                                        key={marker._id}
                                    >
                                        <strong>
                                            {marker.title || marker.name}
                                        </strong>

                                        {(marker.siteName ||
                                            marker.siteId?.name) && (
                                            <p>
                                                {marker.siteName ||
                                                    marker.siteId?.name}
                                            </p>
                                        )}

                                        {(marker.sector ||
                                            marker.sectorId?.label) && (
                                            <p>
                                                {marker.sector ||
                                                    marker.sectorId?.label}
                                            </p>
                                        )}

                                        {marker.distanceKm != null && (
                                            <p className="popup-distance">
                                                {marker.distanceKm} km
                                                à vol d'oiseau
                                            </p>
                                        )}
                                    </div>
                                ))}

                            </div>
                        </Popup>
                    </Marker>
                )
            })}

        </MapContainer>
    )
}